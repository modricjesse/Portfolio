import { useState } from 'react';
import { Download, Film, Monitor, Smartphone } from 'lucide-react';
import type { VideoAspectRatio, VideoDuration } from '../utils/geminiLabLogic';

const SAMPLE_VIDEO_PROMPTS = [
  'Macro close-up of a dark obsidian silicon wafer waking up with subtle cool blue light traces along fine metallic pathways, studio lighting.',
  'Aerial twilight tracking shot gliding smoothly over a modern glass observatory overlooking calm coastal water.',
  'Vertical slow-motion study of soft rain droplets falling across brushed dark slate in gentle mist.',
];

export function GeminiVideoStudio() {
  const [prompt, setPrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>('16:9');
  const [duration, setDuration] = useState<VideoDuration>('5s');
  const [videoDataUrl, setVideoDataUrl] = useState<string | null>(null);
  const [generatedRatio, setGeneratedRatio] = useState<VideoAspectRatio>('16:9');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (trimmed.length < 3 || loading) return;

    setLoading(true);
    setError(null);
    setVideoDataUrl(null);

    try {
      const response = await fetch('/api/gemini/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          aspectRatio,
          duration,
        }),
      });

      const data = (await response.json()) as {
        videoBase64?: string;
        mimeType?: string;
        aspectRatio?: VideoAspectRatio;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || `Video generation failed (${response.status}).`);
      }

      if (!data.videoBase64) {
        throw new Error('No video payload returned by the server.');
      }

      const mime = data.mimeType || 'video/mp4';
      setVideoDataUrl(`data:${mime};base64,${data.videoBase64}`);
      setGeneratedRatio(data.aspectRatio ?? aspectRatio);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to generate video right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#f4f4f0]">
            Text-to-Video Generation Studio
          </h2>
          <p className="mt-1 text-xs text-[#a1a1aa]">
            Generates 720p video via the Gemini Interactions API using <strong className="text-[#f4f4f0]">gemini-omni-1.2-flash</strong> in 16:9 landscape or 9:16 portrait formats.
          </p>
        </div>
        <p className="font-mono text-xs text-[#71717a]">
          Requires a billing-enabled key in Settings &gt; Secrets
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleGenerate();
          }}
          className="space-y-5 lg:col-span-6"
        >
          <div>
            <label
              htmlFor="video-prompt-input"
              className="block text-xs font-medium text-[#a1a1aa]"
            >
              Scene &amp; camera motion prompt
            </label>
            <textarea
              id="video-prompt-input"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the subject, camera motion, lighting, and atmosphere..."
              className="mt-2 w-full rounded-md border border-white/[0.12] bg-[#09090b] px-4 py-3 text-sm text-[#f4f4f0] placeholder:text-[#52525b] focus:border-white/35 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {SAMPLE_VIDEO_PROMPTS.map((sample, index) => (
              <button
                key={sample}
                type="button"
                onClick={() => setPrompt(sample)}
                className="rounded-md border border-white/[0.1] bg-[#09090b] px-3 py-1.5 text-xs text-[#a1a1aa] transition-colors hover:border-white/25 hover:text-[#f4f4f0] cursor-pointer"
              >
                Sample scene {index + 1}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[#a1a1aa]">Aspect ratio</p>
              <div
                className="mt-2 grid grid-cols-2 gap-2"
                role="radiogroup"
                aria-label="Video aspect ratio"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={aspectRatio === '16:9'}
                  onClick={() => setAspectRatio('16:9')}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
                    aspectRatio === '16:9'
                      ? 'border-[#f4f4f0] bg-[#f4f4f0] text-[#09090b] font-semibold'
                      : 'border-white/[0.12] bg-[#09090b] text-[#a1a1aa] hover:text-[#f4f4f0]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  16:9
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={aspectRatio === '9:16'}
                  onClick={() => setAspectRatio('9:16')}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
                    aspectRatio === '9:16'
                      ? 'border-[#f4f4f0] bg-[#f4f4f0] text-[#09090b] font-semibold'
                      : 'border-white/[0.12] bg-[#09090b] text-[#a1a1aa] hover:text-[#f4f4f0]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  9:16
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#a1a1aa]">Clip duration</p>
              <div
                className="mt-2 grid grid-cols-2 gap-2"
                role="radiogroup"
                aria-label="Video duration"
              >
                {(['5s', '10s'] as const).map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    role="radio"
                    aria-checked={duration === dur}
                    onClick={() => setDuration(dur)}
                    className={`min-h-[42px] rounded-md border px-3 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
                      duration === dur
                        ? 'border-[#93c5fd] bg-[#93c5fd]/15 text-[#f4f4f0] font-semibold'
                        : 'border-white/[0.12] bg-[#09090b] text-[#a1a1aa] hover:text-[#f4f4f0]'
                    }`}
                  >
                    {dur}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={prompt.trim().length < 3 || loading}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#f4f4f0] px-5 py-3 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white disabled:opacity-45 cursor-pointer"
          >
            <Film className="h-4 w-4" aria-hidden="true" />
            {loading
              ? `Generating ${aspectRatio} video (${duration})...`
              : `Generate ${aspectRatio} video`}
          </button>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-100"
            >
              {error}
            </div>
          )}
        </form>

        <div className="flex flex-col justify-between rounded-md border border-white/[0.08] bg-[#09090b] p-5 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#71717a]">
            <span className="font-semibold text-[#93c5fd]">Preview Frame</span>
            <span className="font-mono tabular-nums">
              {videoDataUrl ? generatedRatio : aspectRatio} · 720p · {duration}
            </span>
          </div>

          <div
            className={`flex items-center justify-center overflow-hidden rounded-md border border-white/[0.08] bg-[#111114] ${
              (videoDataUrl ? generatedRatio : aspectRatio) === '9:16'
                ? 'mx-auto aspect-[9/16] w-full max-w-[260px]'
                : 'aspect-video w-full'
            }`}
          >
            {loading ? (
              <div className="px-6 text-center space-y-2">
                <p className="text-xs font-semibold text-[#f4f4f0]">
                  Rendering with gemini-omni-1.2-flash
                </p>
                <p className="text-xs text-[#a1a1aa]">
                  Video generation runs server-side via the Interactions API and typically completes in 30–90 seconds.
                </p>
              </div>
            ) : videoDataUrl ? (
              <video
                src={videoDataUrl}
                controls
                playsInline
                loop
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="px-6 text-center space-y-1.5">
                <p className="text-sm font-medium text-[#f4f4f0]">
                  {aspectRatio === '16:9' ? '16:9 Landscape Viewport' : '9:16 Portrait Viewport'}
                </p>
                <p className="text-xs text-[#71717a]">
                  Enter a scene prompt and select Generate to preview your rendered video here.
                </p>
              </div>
            )}
          </div>

          {videoDataUrl && (
            <div className="flex justify-end">
              <a
                href={videoDataUrl}
                download={`gemini-omni-${generatedRatio.replace(':', 'x')}.mp4`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-white/[0.14] bg-[#111114] px-4 py-2 text-xs font-semibold text-[#f4f4f0] transition-colors hover:border-white/30"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download MP4
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
