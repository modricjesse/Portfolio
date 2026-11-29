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
      className="rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-[rgba(225,242,230,0.12)] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold text-[#c9f36a]">
            GitHub Activity &amp; Language Profile
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#f3f5ef]">
            @Modricjesse Repository Contributions
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="GitHub chart view"
            className="inline-flex rounded-lg border border-[rgba(225,242,230,0.16)] bg-[#0b1010] p-1"
          >
            <button
              type="button"
              onClick={() => setChartView('overview')}
              aria-pressed={chartView === 'overview'}
              className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                chartView === 'overview'
                  ? 'bg-[#c9f36a] text-[#0b1010]'
                  : 'text-[#a7b4ad] hover:text-[#f3f5ef]'
              }`}
            >
              Side-by-side
            </button>
            <button
              type="button"
              onClick={() => setChartView('languages')}
              aria-pressed={chartView === 'languages'}
              className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                chartView === 'languages'
                  ? 'bg-[#c9f36a] text-[#0b1010]'
                  : 'text-[#a7b4ad] hover:text-[#f3f5ef]'
              }`}
            >
              Language Share
            </button>
          </div>

          {onViewRepositories && (
            <button
              type="button"
              onClick={onViewRepositories}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[rgba(225,242,230,0.2)] px-3.5 py-2 text-xs font-semibold text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer whitespace-nowrap"
            >
              Open repos
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {loading && repos.length === 0 ? (
        <p className="mt-6 text-sm text-[#a7b4ad]">
          Loading repository contributions and language breakdown from GitHub…
        </p>
      ) : error && repos.length === 0 ? (
        <div
          role="alert"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ff9b70]/40 bg-[#ff9b70]/10 px-4 py-3 text-sm text-[#ffd5c2]"
        >
          <span>{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 font-bold text-[#f3f5ef] underline underline-offset-4 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 border-b border-[rgba(225,242,230,0.1)] pb-6 sm:grid-cols-4">
            <div>
              <p className="text-xs font-medium text-[#9fb0a7]">Public Repositories</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#f3f5ef]">
                {stats.totalRepos}
              </p>
              <p className="mt-0.5 text-xs text-[#a7b4ad]">
                {stats.originalRepos} original · {stats.forkedRepos} forks
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#9fb0a7]">Primary Language</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#c9f36a]">
                {stats.topLanguage}
              </p>
              <p className="mt-0.5 text-xs text-[#a7b4ad]">
                Across {stats.languages.length} languages
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#9fb0a7]">Stars &amp; Forks</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#8ee0c1]">
                {stats.totalStars + stats.totalForks}
              </p>
              <p className="mt-0.5 text-xs text-[#a7b4ad]">
                {stats.totalStars} stars · {stats.totalForks} forks
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#9fb0a7]">Recent 90-Day Updates</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#ff9b70]">
                {stats.activeLast90Days}
              </p>
              <p className="mt-0.5 text-xs text-[#a7b4ad]">Active pushed repos</p>
            </div>
          </div>

          {chartView === 'overview' ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
                    Monthly Repository Contributions (Pushes &amp; Creations)
                  </h3>
                  <span className="font-mono text-xs text-[#c9f36a]">Last 8 active months</span>
                </div>
                <div className="mt-4 h-[240px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height={240} minWidth={260}>
                    <BarChart
                      data={stats.monthlyContributions}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid stroke="rgba(225,242,230,0.08)" vertical={false} />
                      <XAxis
                        dataKey="monthLabel"
                        stroke="#9fb0a7"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: 'rgba(225,242,230,0.14)' }}
                      />
                      <YAxis
                        allowDecimals={false}
                        stroke="#9fb0a7"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(201,243,106,0.06)' }}
                        contentStyle={{
                          backgroundColor: '#0b1010',
                          border: '1px solid rgba(225,242,230,0.2)',
                          borderRadius: '10px',
                          fontSize: '12px',
                          color: '#f3f5ef',
                        }}
                      />
                      <Bar
                        dataKey="pushes"
                        name="Repo pushes"
                        fill="#c9f36a"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="created"
                        name="Repos created"
                        fill="#8ee0c1"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
                  Language Usage Across Repos
                </h3>
                <div className="mt-4 h-[240px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height={240} minWidth={220}>
                    <BarChart
                      data={stats.languages}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid stroke="rgba(225,242,230,0.08)" horizontal={false} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        stroke="#9fb0a7"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="language"
                        width={88}
                        stroke="#d7e1db"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(142,224,193,0.06)' }}
                        contentStyle={{
                          backgroundColor: '#0b1010',
                          border: '1px solid rgba(225,242,230,0.2)',
                          borderRadius: '10px',
                          fontSize: '12px',
                          color: '#f3f5ef',
                        }}
                        formatter={(value) => [`${value ?? 0} repos`, 'Count']}
                      />
                      <Bar dataKey="repos" radius={[0, 4, 4, 0]}>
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
                        backgroundColor: '#0b1010',
                        border: '1px solid rgba(225,242,230,0.2)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: '#f3f5ef',
                      }}
                      formatter={(value, name) => [`${value ?? 0} repos`, String(name ?? '')]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-7">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
                  Distribution Breakdown &amp; Top Repositories
                </h3>
                <div className="mt-3 divide-y divide-[rgba(225,242,230,0.1)] border-y border-[rgba(225,242,230,0.1)]">
                  {stats.languages.map((lang) => (
                    <div
                      key={lang.language}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <span className="font-semibold text-[#f3f5ef]">{lang.language}</span>
                      <span className="font-mono text-xs tabular-nums text-[#b5c2bb]">
                        {lang.repos} {lang.repos === 1 ? 'repo' : 'repos'} · {lang.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#9fb0a7]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#d7e1db]">
                    <GitBranch className="h-3.5 w-3.5 text-[#c9f36a]" aria-hidden="true" />
                    Highlights:
                  </span>
                  {stats.topRepos.slice(0, 4).map((repo) => (
                    <a
                      key={repo.name}
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#c9f36a] underline underline-offset-4"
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
