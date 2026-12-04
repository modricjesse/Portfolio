import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  createEndorsementRecord,
  createInquiryRecord,
  createProjectRecord,
  deleteEndorsementRecord,
  deleteInquiryRecord,
  deleteProjectRecord,
  listEndorsements,
  listUserInquiries,
  listUserProjects,
} from './src/db/queries.ts';
import {
  validateEndorsementInput,
  validateInquiryInput,
  validateProjectInput,
  type GithubRepoDto,
} from './src/utils/portfolioLogic.ts';
import {
  formatGeminiApiError,
  validateAudioTranscribeRequest,
  validateChatRequest,
  validateSearchRequest,
  validateVideoRequest,
} from './src/utils/geminiLabLogic.ts';
import {
  runGeminiChat,
  runGeminiSearch,
  runGeminiTranscribe,
  runGeminiVideo,
} from './src/lib/geminiService.ts';

dotenv.config();

const GITHUB_USERNAME = 'Modricjesse';
const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000;

interface GithubCacheEntry {
  fetchedAt: number;
  repos: GithubRepoDto[];
}

let githubReposCache: GithubCacheEntry | null = null;

interface RawGithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  fork: boolean;
  archived: boolean;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  updated_at?: string;
  created_at: string;
}

async function fetchModricjesseGithubRepos(): Promise<{
  repos: GithubRepoDto[];
  cached: boolean;
}> {
  const now = Date.now();
  if (githubReposCache && now - githubReposCache.fetchedAt < GITHUB_CACHE_TTL_MS) {
    return { repos: githubReposCache.repos, cached: true };
  }

  const url = `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=pushed`;
  const baseHeaders: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'jesse-modric-portfolio',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  const hasUsableToken =
    Boolean(token) && !token!.startsWith('MY_') && token !== 'undefined' && token !== 'null';

  let response: Response;
  if (hasUsableToken) {
    response = await fetch(url, {
      headers: {
        ...baseHeaders,
        Authorization: `Bearer ${token}`,
      },
    });

    // If a configured token is expired or invalid (401/403), retry public endpoint unauthenticated
    if (response.status === 401 || response.status === 403) {
      response = await fetch(url, { headers: baseHeaders });
    }
  } else {
    response = await fetch(url, { headers: baseHeaders });
  }

  if (!response.ok) {
    if (githubReposCache) {
      return { repos: githubReposCache.repos, cached: true };
    }
    throw new Error(`GitHub API responded with status ${response.status}.`);
  }

  const raw = (await response.json()) as unknown;
  if (!Array.isArray(raw)) {
    throw new Error('Unexpected response format from GitHub API.');
  }

  const repos: GithubRepoDto[] = (raw as RawGithubRepo[])
    .filter((item) => item && typeof item.id === 'number' && typeof item.name === 'string')
    .map((item) => ({
      id: item.id,
      name: item.name,
      fullName: String(item.full_name ?? `${GITHUB_USERNAME}/${item.name}`),
      description: typeof item.description === 'string' ? item.description : null,
      htmlUrl: String(item.html_url ?? ''),
      homepage: typeof item.homepage === 'string' && item.homepage.trim() ? item.homepage.trim() : null,
      language: typeof item.language === 'string' && item.language.trim() ? item.language.trim() : null,
      topics: Array.isArray(item.topics) ? item.topics.filter((t) => typeof t === 'string') : [],
      fork: Boolean(item.fork),
      archived: Boolean(item.archived),
      stargazersCount: Number(item.stargazers_count ?? 0),
      forksCount: Number(item.forks_count ?? 0),
      pushedAt: String(item.pushed_at ?? item.updated_at ?? ''),
      createdAt: String(item.created_at ?? ''),
    }));

  githubReposCache = { fetchedAt: now, repos };
  return { repos, cached: false };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  const defaultJsonParser = express.json({ limit: '100kb' });
  app.use((req, res, next) => {
    if (req.path === '/api/gemini/transcribe') {
      return next();
    }
    return defaultJsonParser(req, res, next);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/gemini/chat', async (req, res) => {
    const validation = validateChatRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    try {
      const result = await runGeminiChat(validation.data);
      return res.json(result);
    } catch (error: unknown) {
      console.error('Gemini chat error:', error);
      const formatted = formatGeminiApiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/gemini/search', async (req, res) => {
    const validation = validateSearchRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    try {
      const result = await runGeminiSearch(validation.data.query);
      return res.json(result);
    } catch (error: unknown) {
      console.error('Gemini search grounding error:', error);
      const formatted = formatGeminiApiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/gemini/transcribe', express.json({ limit: '15mb' }), async (req, res) => {
    const validation = validateAudioTranscribeRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    try {
      const result = await runGeminiTranscribe(validation.data);
      return res.json(result);
    } catch (error: unknown) {
      console.error('Gemini audio transcription error:', error);
      const formatted = formatGeminiApiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/gemini/video', async (req, res) => {
    const validation = validateVideoRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    try {
      const result = await runGeminiVideo(validation.data);
      return res.json(result);
    } catch (error: unknown) {
      console.error('Gemini video generation error:', error);
      const formatted = formatGeminiApiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.get('/api/github-repos', async (_req, res) => {
    try {
      const { repos, cached } = await fetchModricjesseGithubRepos();
      res.json({
        username: GITHUB_USERNAME,
        profileUrl: `https://github.com/${GITHUB_USERNAME}`,
        repos,
        cached,
      });
    } catch (error: unknown) {
      console.error('GitHub repository fetch failed:', error);
      res.status(502).json({
        error: 'Unable to sync GitHub repositories right now.',
      });
    }
  });

  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      if (!uid || !email) {
        return res.status(400).json({ error: 'Authenticated account must include an email address.' });
      }
      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      res.json({ user });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Unable to load user profile.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/inquiries', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      if (!uid || !email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      const items = await listUserInquiries(user.id);
      res.json({ inquiries: items });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to fetch inquiries.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/inquiries', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      if (!uid || !email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const payload = {
        senderName: String(req.body?.senderName ?? ''),
        senderEmail: String(req.body?.senderEmail ?? email),
        pillar: String(req.body?.pillar ?? ''),
        subject: String(req.body?.subject ?? ''),
        message: String(req.body?.message ?? ''),
      };

      const validation = validateInquiryInput(payload);
      if (!validation.valid) {
        return res.status(400).json({ error: 'Validation failed', errors: validation.errors });
      }

      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      const created = await createInquiryRecord({
        userId: user.id,
        senderName: payload.senderName.trim(),
        senderEmail: payload.senderEmail.trim(),
        pillar: payload.pillar,
        subject: payload.subject.trim(),
        message: payload.message.trim(),
      });
      res.status(201).json({ inquiry: created });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to submit inquiry.';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/inquiries/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      const id = Number(req.params.id);
      if (!uid || !email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid inquiry ID.' });
      }

      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      const deleted = await deleteInquiryRecord(id, user.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Inquiry not found.' });
      }
      res.json({ deletedId: deleted.id });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to delete inquiry.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/endorsements', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      if (!uid || !email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      const items = await listEndorsements();
      res.json({ endorsements: items, currentUserId: user.id });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to fetch endorsements.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/endorsements', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      if (!uid || !email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const payload = {
        authorName: String(req.body?.authorName ?? req.user?.name ?? ''),
        authorRole: String(req.body?.authorRole ?? ''),
        pillar: String(req.body?.pillar ?? ''),
        quote: String(req.body?.quote ?? ''),
      };

      const validation = validateEndorsementInput(payload);
      if (!validation.valid) {
        return res.status(400).json({ error: 'Validation failed', errors: validation.errors });
      }

      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      const created = await createEndorsementRecord({
        userId: user.id,
        authorName: payload.authorName.trim(),
        authorRole: payload.authorRole.trim(),
        pillar: payload.pillar,
        quote: payload.quote.trim(),
      });
      res.status(201).json({ endorsement: created });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to post endorsement.';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/endorsements/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      const id = Number(req.params.id);
      if (!uid || !email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid endorsement ID.' });
      }

      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      const deleted = await deleteEndorsementRecord(id, user.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Endorsement not found.' });
      }
      res.json({ deletedId: deleted.id });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to remove endorsement.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      if (!uid || !email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      const items = await listUserProjects(user.id);
      res.json({ projects: items });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to load custom projects.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      if (!uid || !email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const payload = {
        title: String(req.body?.title ?? ''),
        categoryLabel: String(req.body?.categoryLabel ?? ''),
        pillar: String(req.body?.pillar ?? ''),
        summary: String(req.body?.summary ?? ''),
        tags: String(req.body?.tags ?? ''),
        linkLabel: String(req.body?.linkLabel ?? ''),
        linkUrl: String(req.body?.linkUrl ?? ''),
      };

      const validation = validateProjectInput(payload);
      if (!validation.valid) {
        return res.status(400).json({ error: 'Validation failed', errors: validation.errors });
      }

      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      const created = await createProjectRecord({
        userId: user.id,
        title: payload.title.trim(),
        categoryLabel: payload.categoryLabel.trim(),
        pillar: payload.pillar,
        summary: payload.summary.trim(),
        tags: payload.tags.trim(),
        linkLabel: payload.linkLabel.trim(),
        linkUrl: payload.linkUrl.trim(),
      });
      res.status(201).json({ project: created });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to save custom project.';
      res.status(500).json({ error: msg });
    }
  });

  app.delete('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      const id = Number(req.params.id);
      if (!uid || !email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid project ID.' });
      }

      const user = await getOrCreateUser(uid, email, req.user?.name ?? null);
      const deleted = await deleteProjectRecord(id, user.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      res.json({ deletedId: deleted.id });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to remove project.';
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
