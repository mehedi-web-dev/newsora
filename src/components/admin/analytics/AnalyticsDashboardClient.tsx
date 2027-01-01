"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminButton,
  AdminInput,
  EmptyState,
  PaginationBar,
  TableSkeleton,
} from "@/components/admin/ui/AdminPrimitives";
import type { AnalyticsRangePreset } from "@/lib/analytics/date-range";

interface AnalyticsReport {
  timezone: string;
  range: {
    preset: AnalyticsRangePreset;
    from: string;
    to: string;
    today: string;
  };
  overview: {
    totalPublishedArticles: number;
    totalViewsAllTime: number;
    viewsToday: number;
    viewsInRange: number;
    averageViewsPerArticle: number;
    bnViewsInRange: number;
    enViewsInRange: number;
  };
  dailyViews: Array<{
    dateKey: string;
    bn: number;
    en: number;
    total: number;
  }>;
  articlePerformance: {
    items: Array<{
      articleId: string;
      title: { bn?: string; en?: string };
      slug: { bn?: string; en?: string };
      categoryName: { bn?: string; en?: string };
      authorName: { bn?: string; en?: string };
      totalViews: number;
      bnViews: number;
      enViews: number;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
  trendingArticles: Array<{
    articleId: string;
    title: { bn?: string; en?: string };
    totalViews: number;
  }>;
  recentlyPublished: Array<{
    articleId: string;
    title: { bn?: string; en?: string };
    publishedAt?: string;
    viewsInRange: number;
  }>;
  categoriesPerformance: Array<{
    categoryId: string;
    name: { bn?: string; en?: string };
    totalViews: number;
    bnViews: number;
    enViews: number;
  }>;
  authorsPerformance: Array<{
    authorId: string;
    name: { bn?: string; en?: string };
    publishedCount: number;
    totalViews: number;
    bnViews: number;
    enViews: number;
  }>;
}

function DailyViewsChart({
  data,
}: {
  data: AnalyticsReport["dailyViews"];
}) {
  if (data.length === 0) {
    return null;
  }

  const width = 760;
  const height = 220;
  const padLeft = 40;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 32;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxVal = Math.max(1, ...data.map((d) => d.total));
  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW / 2;

  const pointsTotal = data
    .map((d, i) => {
      const x = padLeft + (data.length > 1 ? i * stepX : innerW / 2);
      const y = padTop + innerH - (d.total / maxVal) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const firstLabel = data[0]?.dateKey ?? "";
  const midLabel = data[Math.floor(data.length / 2)]?.dateKey ?? "";
  const lastLabel = data[data.length - 1]?.dateKey ?? "";

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Daily article views line chart from ${firstLabel} to ${lastLabel}`}
        className="h-56 w-full min-w-[480px]"
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + innerH - ratio * innerH;
          const label = Math.round(maxVal * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#e5e5e5"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 6}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#666666"
              >
                {label}
              </text>
            </g>
          );
        })}

        <polyline
          fill="none"
          stroke="#c8102e"
          strokeWidth="2.5"
          points={pointsTotal}
        />

        {data.map((d, i) => {
          const x = padLeft + (data.length > 1 ? i * stepX : innerW / 2);
          const y = padTop + innerH - (d.total / maxVal) * innerH;
          return (
            <circle key={d.dateKey} cx={x} cy={y} r="3" fill="#c8102e">
              <title>{`${d.dateKey}: ${d.total} views (BN: ${d.bn}, EN: ${d.en})`}</title>
            </circle>
          );
        })}

        <text x={padLeft} y={height - 8} fontSize="10" fill="#666666">
          {firstLabel}
        </text>
        {data.length > 2 && (
          <text
            x={padLeft + innerW / 2}
            y={height - 8}
            textAnchor="middle"
            fontSize="10"
            fill="#666666"
          >
            {midLabel}
          </text>
        )}
        <text
          x={width - padRight}
          y={height - 8}
          textAnchor="end"
          fontSize="10"
          fill="#666666"
        >
          {lastLabel}
        </text>
      </svg>
    </div>
  );
}

export function AnalyticsDashboardClient() {
  const [range, setRange] = useState<AnalyticsRangePreset>("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [appliedCustom, setAppliedCustom] = useState<{
    from: string;
    to: string;
  } | null>(null);
  const [page, setPage] = useState(1);

  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        range,
        page: String(page),
        limit: "10",
      });
      if (range === "custom" && appliedCustom) {
        qs.set("from", appliedCustom.from);
        qs.set("to", appliedCustom.to);
      }

      const res = await fetch(`/api/analytics?${qs.toString()}`, {
        cache: "no-store",
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error?.message || "Failed to load editorial analytics.");
        return;
      }
      setReport(payload.data);
    } catch {
      setError("Unable to reach /api/analytics.");
    } finally {
      setLoading(false);
    }
  }, [range, appliedCustom, page]);

  useEffect(() => {
    if (range === "custom" && !appliedCustom) {
      return;
    }
    const id = setTimeout(() => {
      void loadAnalytics();
    }, 0);
    return () => clearTimeout(id);
  }, [loadAnalytics, range, appliedCustom]);

  function handlePresetChange(nextRange: AnalyticsRangePreset) {
    setRange(nextRange);
    setPage(1);
    if (nextRange !== "custom") {
      setAppliedCustom(null);
    }
  }

  function handleApplyCustom(e: React.FormEvent) {
    e.preventDefault();
    if (!customFrom || !customTo) {
      setError("Select both start and end dates for a custom range.");
      return;
    }
    setPage(1);
    setAppliedCustom({ from: customFrom, to: customTo });
  }

  const totalLocaleViews =
    (report?.overview.bnViewsInRange ?? 0) +
    (report?.overview.enViewsInRange ?? 0);
  const bnPct =
    totalLocaleViews > 0
      ? Math.round(((report?.overview.bnViewsInRange ?? 0) / totalLocaleViews) * 100)
      : 0;
  const enPct = totalLocaleViews > 0 ? 100 - bnPct : 0;

  const maxCatViews = Math.max(
    1,
    ...(report?.categoriesPerformance.map((c) => c.totalViews) ?? [1]),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border border-border bg-bg p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "7d", label: "Last 7 Days" },
              { id: "30d", label: "Last 30 Days" },
              { id: "90d", label: "Last 90 Days" },
              { id: "custom", label: "Custom Range" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handlePresetChange(opt.id)}
              className={`h-9 px-3 text-xs font-bold tracking-wide uppercase transition-colors ${
                range === opt.id
                  ? "bg-brand text-white"
                  : "border border-border-strong bg-bg text-ink hover:border-ink"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {range === "custom" && (
          <form onSubmit={handleApplyCustom} className="flex flex-wrap items-end gap-2">
            <div>
              <label className="mb-1 block text-[10px] font-bold text-ink-muted uppercase">
                From (Asia/Dhaka)
              </label>
              <AdminInput
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="h-9 w-40"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold text-ink-muted uppercase">
                To (Asia/Dhaka)
              </label>
              <AdminInput
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="h-9 w-40"
              />
            </div>
            <AdminButton type="submit" size="sm" className="h-9">
              Apply
            </AdminButton>
          </form>
        )}
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <div
          role="alert"
          className="border border-brand/40 bg-bg p-6 text-center"
        >
          <h2 className="font-serif text-lg font-bold text-ink">
            Unable to load analytics
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">{error}</p>
          <AdminButton
            type="button"
            variant="primary"
            className="mt-4"
            onClick={() => void loadAnalytics()}
          >
            Retry
          </AdminButton>
        </div>
      ) : !report ? null : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[
              {
                label: "Published Articles",
                value: report.overview.totalPublishedArticles,
              },
              {
                label: "Total Views (All Time)",
                value: report.overview.totalViewsAllTime,
              },
              {
                label: "Views Today (Dhaka)",
                value: report.overview.viewsToday,
                highlight: true,
              },
              {
                label: `Views (${report.range.from} → ${report.range.to})`,
                value: report.overview.viewsInRange,
              },
              {
                label: "Avg Views / Article",
                value: report.overview.averageViewsPerArticle,
              },
            ].map((card) => (
              <div
                key={card.label}
                className={`border border-border bg-bg p-4 ${
                  card.highlight ? "border-t-4 border-t-brand" : ""
                }`}
              >
                <div className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  {card.label}
                </div>
                <div className="mt-2 font-serif text-2xl font-bold text-ink">
                  {card.value}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section
              aria-labelledby="daily-views-heading"
              className="border border-border bg-bg p-5 lg:col-span-8"
            >
              <div className="mb-4 flex items-center justify-between border-b border-border pb-2">
                <h2
                  id="daily-views-heading"
                  className="font-serif text-lg font-bold text-ink"
                >
                  Daily Views Trend
                </h2>
                <span className="text-[11px] font-medium text-ink-muted">
                  Timezone: {report.timezone}
                </span>
              </div>
              <DailyViewsChart data={report.dailyViews} />
            </section>

            <section
              aria-labelledby="locale-split-heading"
              className="border border-border bg-bg p-5 lg:col-span-4"
            >
              <h2
                id="locale-split-heading"
                className="border-b border-border pb-2 font-serif text-lg font-bold text-ink"
              >
                Bengali vs English Readership
              </h2>
              {totalLocaleViews === 0 ? (
                <p className="mt-4 text-xs text-ink-muted">
                  No article views recorded in this date range yet.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  <div
                    className="flex h-4 w-full overflow-hidden bg-surface-alt"
                    role="img"
                    aria-label={`Bengali ${bnPct}% versus English ${enPct}% readership`}
                  >
                    <div
                      style={{ width: `${bnPct}%` }}
                      className="bg-brand"
                      title={`Bengali: ${report.overview.bnViewsInRange} (${bnPct}%)`}
                    />
                    <div
                      style={{ width: `${enPct}%` }}
                      className="bg-ink"
                      title={`English: ${report.overview.enViewsInRange} (${enPct}%)`}
                    />
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-semibold text-ink">
                        <span className="h-2.5 w-2.5 bg-brand" aria-hidden="true" />
                        Bengali (BN)
                      </span>
                      <span className="font-mono text-ink-secondary">
                        {report.overview.bnViewsInRange} ({bnPct}%)
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-semibold text-ink">
                        <span className="h-2.5 w-2.5 bg-ink" aria-hidden="true" />
                        English (EN)
                      </span>
                      <span className="font-mono text-ink-secondary">
                        {report.overview.enViewsInRange} ({enPct}%)
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section
              aria-labelledby="category-perf-heading"
              className="border border-border bg-bg p-5 lg:col-span-6"
            >
              <h2
                id="category-perf-heading"
                className="border-b border-border pb-2 font-serif text-lg font-bold text-ink"
              >
                Category Performance
              </h2>
              {report.categoriesPerformance.length === 0 ? (
                <p className="mt-4 text-xs text-ink-muted">
                  No category view data available for the selected range.
                </p>
              ) : (
                <ul className="mt-4 space-y-3" aria-label="Views by category">
                  {report.categoriesPerformance.map((cat) => {
                    const widthPct = Math.max(
                      4,
                      Math.round((cat.totalViews / maxCatViews) * 100),
                    );
                    const label = cat.name?.en || cat.name?.bn || cat.categoryId;
                    return (
                      <li key={cat.categoryId} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-ink">{label}</span>
                          <span className="font-mono text-ink-secondary">
                            {cat.totalViews} (BN {cat.bnViews} · EN {cat.enViews})
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-surface-alt">
                          <div
                            style={{ width: `${widthPct}%` }}
                            className="h-full bg-brand"
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section
              aria-labelledby="trending-recent-heading"
              className="space-y-5 border border-border bg-bg p-5 lg:col-span-6"
            >
              <div>
                <h2
                  id="trending-recent-heading"
                  className="border-b border-border pb-2 font-serif text-lg font-bold text-ink"
                >
                  Trending (Last 24h)
                </h2>
                {report.trendingArticles.length === 0 ? (
                  <p className="mt-3 text-xs text-ink-muted">
                    No views recorded in the last 24 hours.
                  </p>
                ) : (
                  <ol className="mt-3 divide-y divide-border text-xs">
                    {report.trendingArticles.map((art, idx) => (
                      <li
                        key={art.articleId}
                        className="flex items-center justify-between gap-3 py-2"
                      >
                        <span className="font-semibold text-ink">
                          <span className="mr-2 font-mono text-brand">
                            0{idx + 1}
                          </span>
                          {art.title?.en || art.title?.bn || "Untitled"}
                        </span>
                        <span className="shrink-0 font-mono text-ink-secondary">
                          {art.totalViews} views
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <div>
                <h3 className="border-b border-border pb-2 font-serif text-base font-bold text-ink">
                  Recently Published
                </h3>
                {report.recentlyPublished.length === 0 ? (
                  <p className="mt-3 text-xs text-ink-muted">
                    No published articles yet.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-border text-xs">
                    {report.recentlyPublished.map((art) => (
                      <li
                        key={art.articleId}
                        className="flex items-center justify-between gap-3 py-2"
                      >
                        <span className="font-semibold text-ink">
                          {art.title?.en || art.title?.bn || "Untitled"}
                        </span>
                        <span className="shrink-0 font-mono text-ink-secondary">
                          {art.viewsInRange} views
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>

          <section
            aria-labelledby="article-perf-heading"
            className="border border-border bg-bg p-5"
          >
            <h2
              id="article-perf-heading"
              className="border-b border-border pb-2 font-serif text-lg font-bold text-ink"
            >
              Top Performing Articles
            </h2>
            {report.articlePerformance.items.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No article views recorded yet"
                  description="Views are recorded when readers visit published Bengali or English article pages."
                />
              </div>
            ) : (
              <>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                        <th className="py-2 pr-4">Headline</th>
                        <th className="py-2 pr-4">Category</th>
                        <th className="py-2 pr-4">Author</th>
                        <th className="py-2 pr-4 text-right">Total Views</th>
                        <th className="py-2 pr-4 text-right">BN</th>
                        <th className="py-2 text-right">EN</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {report.articlePerformance.items.map((row) => (
                        <tr key={row.articleId}>
                          <td className="py-2.5 pr-4 font-semibold text-ink">
                            {row.title?.en || row.title?.bn || "Untitled"}
                          </td>
                          <td className="py-2.5 pr-4 text-ink-secondary">
                            {row.categoryName?.en || row.categoryName?.bn || "—"}
                          </td>
                          <td className="py-2.5 pr-4 text-ink-secondary">
                            {row.authorName?.en || row.authorName?.bn || "—"}
                          </td>
                          <td className="py-2.5 pr-4 text-right font-mono font-bold text-ink">
                            {row.totalViews}
                          </td>
                          <td className="py-2.5 pr-4 text-right font-mono text-ink-secondary">
                            {row.bnViews}
                          </td>
                          <td className="py-2.5 text-right font-mono text-ink-secondary">
                            {row.enViews}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <PaginationBar
                  page={report.articlePerformance.pagination.page}
                  totalPages={report.articlePerformance.pagination.totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </section>

          <section
            aria-labelledby="author-perf-heading"
            className="border border-border bg-bg p-5"
          >
            <h2
              id="author-perf-heading"
              className="border-b border-border pb-2 font-serif text-lg font-bold text-ink"
            >
              Author Analytics
            </h2>
            {report.authorsPerformance.length === 0 ? (
              <p className="mt-3 text-xs text-ink-muted">
                No published author metrics available.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                      <th className="py-2 pr-4">Author</th>
                      <th className="py-2 pr-4 text-right">Published</th>
                      <th className="py-2 pr-4 text-right">Total Views</th>
                      <th className="py-2 pr-4 text-right">BN</th>
                      <th className="py-2 text-right">EN</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {report.authorsPerformance.map((auth) => (
                      <tr key={auth.authorId}>
                        <td className="py-2.5 pr-4 font-semibold text-ink">
                          {auth.name?.en || auth.name?.bn || auth.authorId}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-mono text-ink-secondary">
                          {auth.publishedCount}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-mono font-bold text-ink">
                          {auth.totalViews}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-mono text-ink-secondary">
                          {auth.bnViews}
                        </td>
                        <td className="py-2.5 text-right font-mono text-ink-secondary">
                          {auth.enViews}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
