import { useMemo, useState } from 'react';
import { ArrowUpRight, GitBranch, RefreshCw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { computeGithubStatsSummary } from '../utils/githubStatsLogic';
import type { GithubRepoDto } from '../utils/portfolioLogic';

interface GithubStatsSummaryProps {
  repos: GithubRepoDto[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  onViewRepositories?: () => void;
}

type ChartPerspective = 'overview' | 'languages';

export function GithubStatsSummary({
  repos,
  loading,
  error,
  onRetry,
  onViewRepositories,
}: GithubStatsSummaryProps) {
  const [chartView, setChartView] = useState<ChartPerspective>('overview');
  const stats = useMemo(() => computeGithubStatsSummary(repos), [repos]);

  return (
    <section
      aria-label="GitHub statistics summary"
      data-testid="github-stats-summary"
      className="rounded-lg border border-white/[0.08] bg-[#111114] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93c5fd]">
            Live GitHub Telemetry
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#f4f4f0]">
            @Modricjesse Repository Activity
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="GitHub chart view"
            className="inline-flex rounded-md border border-white/[0.1] bg-[#09090b] p-1"
          >
            <button
              type="button"
              onClick={() => setChartView('overview')}
              aria-pressed={chartView === 'overview'}
              className={`min-h-[34px] rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                chartView === 'overview'
                  ? 'bg-[#f4f4f0] text-[#09090b] font-semibold'
                  : 'text-[#a1a1aa] hover:text-[#f4f4f0]'
              }`}
            >
              Side-by-side
            </button>
            <button
              type="button"
              onClick={() => setChartView('languages')}
              aria-pressed={chartView === 'languages'}
              className={`min-h-[34px] rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                chartView === 'languages'
                  ? 'bg-[#f4f4f0] text-[#09090b] font-semibold'
                  : 'text-[#a1a1aa] hover:text-[#f4f4f0]'
              }`}
            >
              Language Share
            </button>
          </div>

          {onViewRepositories && (
            <button
              type="button"
              onClick={onViewRepositories}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-[#f4f4f0] transition-colors hover:border-white/30 cursor-pointer whitespace-nowrap"
            >
              Browse builds
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {loading && repos.length === 0 ? (
        <p className="mt-6 text-sm text-[#a1a1aa]">
          Loading repository contributions and language breakdown from GitHub…
        </p>
      ) : error && repos.length === 0 ? (
        <div
          role="alert"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-sm text-amber-100"
        >
          <span>{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 font-semibold text-[#f4f4f0] underline underline-offset-4 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 border-b border-white/[0.08] pb-6 sm:grid-cols-4">
            <div>
              <p className="text-xs font-medium text-[#71717a]">Public Repositories</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#f4f4f0]">
                {stats.totalRepos}
              </p>
              <p className="mt-0.5 text-xs text-[#a1a1aa]">
                {stats.originalRepos} original · {stats.forkedRepos} forks
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#71717a]">Primary Language</p>
              <p className="mt-1 font-display text-2xl font-semibold text-[#93c5fd]">
                {stats.topLanguage}
              </p>
              <p className="mt-0.5 text-xs text-[#a1a1aa]">
                Across {stats.languages.length} languages
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#71717a]">Stars &amp; Forks</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#f4f4f0]">
                {stats.totalStars + stats.totalForks}
              </p>
              <p className="mt-0.5 text-xs text-[#a1a1aa]">
                {stats.totalStars} stars · {stats.totalForks} forks
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#71717a]">Recent 90-Day Updates</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#f4f4f0]">
                {stats.activeLast90Days}
              </p>
              <p className="mt-0.5 text-xs text-[#a1a1aa]">Active pushed repos</p>
            </div>
          </div>

          {chartView === 'overview' ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
                    Monthly Repository Contributions
                  </h3>
                  <span className="font-mono text-xs text-[#93c5fd]">Last 8 active months</span>
                </div>
                <div className="mt-4 h-[240px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height={240} minWidth={260}>
                    <BarChart
                      data={stats.monthlyContributions}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                      <XAxis
                        dataKey="monthLabel"
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                      />
                      <YAxis
                        allowDecimals={false}
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                        contentStyle={{
                          backgroundColor: '#09090b',
                          border: '1px solid rgba(255,255,255,0.16)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#f4f4f0',
                        }}
                      />
                      <Bar
                        dataKey="pushes"
                        name="Repo pushes"
                        fill="#f4f4f0"
                        radius={[3, 3, 0, 0]}
                      />
                      <Bar
                        dataKey="created"
                        name="Repos created"
                        fill="#93c5fd"
                        radius={[3, 3, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
                  Language Usage Across Repos
                </h3>
                <div className="mt-4 h-[240px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height={240} minWidth={220}>
                    <BarChart
                      data={stats.languages}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="language"
                        width={88}
                        stroke="#d4d4d8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                        contentStyle={{
                          backgroundColor: '#09090b',
                          border: '1px solid rgba(255,255,255,0.16)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#f4f4f0',
                        }}
                        formatter={(value) => [`${value ?? 0} repos`, 'Count']}
                      />
                      <Bar dataKey="repos" radius={[0, 3, 3, 0]}>
                        {stats.languages.map((entry) => (
                          <Cell key={entry.language} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="h-[240px] w-full min-w-0 lg:col-span-5">
                <ResponsiveContainer width="100%" height={240} minWidth={220}>
                  <PieChart>
                    <Pie
                      data={stats.languages}
                      dataKey="repos"
                      nameKey="language"
                      innerRadius={56}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {stats.languages.map((entry) => (
                        <Cell key={entry.language} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#09090b',
                        border: '1px solid rgba(255,255,255,0.16)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#f4f4f0',
                      }}
                      formatter={(value, name) => [`${value ?? 0} repos`, String(name ?? '')]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-7">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
                  Distribution Breakdown &amp; Top Repositories
                </h3>
                <div className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {stats.languages.map((lang) => (
                    <div
                      key={lang.language}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <span className="font-medium text-[#f4f4f0]">{lang.language}</span>
                      <span className="font-mono text-xs tabular-nums text-[#a1a1aa]">
                        {lang.repos} {lang.repos === 1 ? 'repo' : 'repos'} · {lang.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#71717a]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#d4d4d8]">
                    <GitBranch className="h-3.5 w-3.5 text-[#93c5fd]" aria-hidden="true" />
                    Direct links:
                  </span>
                  {stats.topRepos.slice(0, 4).map((repo) => (
                    <a
                      key={repo.name}
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#a1a1aa] underline underline-offset-4 hover:text-[#f4f4f0]"
                    >
                      {repo.name}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
