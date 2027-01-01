"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { EditorOptionItem } from "@/components/admin/editor/NewsEditorForm";
import {
  AdminButton,
  AdminInput,
  AdminSelect,
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import {
  dhakaDateTimeLocalToUtcIso,
  formatUtcToDhakaTime,
  getMonthGrid,
  getWeekGrid,
  shiftDhakaDateKey,
  shiftDhakaMonth,
  utcIsoToDhakaDateTimeLocal,
} from "@/lib/calendar/date-utils";
import type { CalendarEventItem } from "@/services/calendar.service";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const CALENDAR_STATUS_OPTIONS = [
  "DRAFT",
  "PENDING_REVIEW",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
] as const;

export function EditorialCalendarClient({
  categories,
  authors,
  canSchedule,
  initialDateKey,
}: {
  categories: EditorOptionItem[];
  authors: EditorOptionItem[];
  canSchedule: boolean;
  initialDateKey: string;
}) {
  const { pushToast } = useToast();

  const [viewMode, setViewMode] = useState<"month" | "week">("month");
  const [anchorDateKey, setAnchorDateKey] = useState(initialDateKey);
  const [selectedDateKey, setSelectedDateKey] = useState(initialDateKey);

  const [status, setStatus] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [locale, setLocale] = useState("");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeEvent, setActiveEvent] = useState<CalendarEventItem | null>(null);
  const [scheduleInput, setScheduleInput] = useState("");
  const [rescheduling, setRescheduling] = useState(false);

  const grid = useMemo(() => {
    return viewMode === "month"
      ? getMonthGrid(anchorDateKey)
      : getWeekGrid(anchorDateKey);
  }, [viewMode, anchorDateKey]);

  const queryFrom = customFrom || grid.fromKey;
  const queryTo = customTo || grid.toKey;

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        from: queryFrom,
        to: queryTo,
      });
      if (status) qs.set("status", status);
      if (author) qs.set("author", author);
      if (category) qs.set("category", category);
      if (locale) qs.set("locale", locale);

      const res = await fetch(`/api/calendar?${qs.toString()}`, {
        cache: "no-store",
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error?.message || "Failed to load calendar events.");
        setEvents([]);
        return;
      }
      setEvents(payload.data?.events ?? []);
    } catch {
      setError("Unable to reach /api/calendar.");
    } finally {
      setLoading(false);
    }
  }, [queryFrom, queryTo, status, author, category, locale]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadEvents();
    }, 0);
    return () => clearTimeout(id);
  }, [loadEvents]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    for (const ev of events) {
      const list = map.get(ev.eventDateKey) ?? [];
      list.push(ev);
      map.set(ev.eventDateKey, list);
    }
    return map;
  }, [events]);

  const selectedDayEvents = eventsByDay.get(selectedDateKey) ?? [];

  function handlePrev() {
    setCustomFrom("");
    setCustomTo("");
    setAnchorDateKey((prev) =>
      viewMode === "month"
        ? shiftDhakaMonth(prev, -1)
        : shiftDhakaDateKey(prev, -7),
    );
  }

  function handleNext() {
    setCustomFrom("");
    setCustomTo("");
    setAnchorDateKey((prev) =>
      viewMode === "month"
        ? shiftDhakaMonth(prev, 1)
        : shiftDhakaDateKey(prev, 7),
    );
  }

  function handleToday() {
    setCustomFrom("");
    setCustomTo("");
    setAnchorDateKey(initialDateKey);
    setSelectedDateKey(initialDateKey);
  }

  function openEventModal(ev: CalendarEventItem) {
    setActiveEvent(ev);
    setScheduleInput(utcIsoToDhakaDateTimeLocal(ev.scheduledAt));
  }

  async function handleReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!activeEvent) return;
    const utcIso = dhakaDateTimeLocalToUtcIso(scheduleInput);
    if (!utcIso) {
      pushToast("error", "Select a valid future date and time (Asia/Dhaka).");
      return;
    }

    setRescheduling(true);
    try {
      const res = await fetch(`/api/news/${activeEvent.id}/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledAt: utcIso }),
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to schedule article.");
        return;
      }
      pushToast("success", "Article publishing schedule updated.");
      setActiveEvent(null);
      await loadEvents();
    } catch {
      pushToast("error", "Network error while updating schedule.");
    } finally {
      setRescheduling(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-bg p-4">
        <div className="flex flex-wrap items-center gap-2">
          <AdminButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={handlePrev}
          >
            ← Prev
          </AdminButton>
          <AdminButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleToday}
          >
            Today
          </AdminButton>
          <AdminButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleNext}
          >
            Next →
          </AdminButton>
          <span className="ml-2 font-serif text-lg font-bold text-ink">
            {grid.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-ink-muted">
            Asia/Dhaka
          </span>
          <button
            type="button"
            onClick={() => setViewMode("month")}
            className={`h-9 px-3 text-xs font-bold uppercase ${
              viewMode === "month"
                ? "bg-brand text-white"
                : "border border-border-strong bg-bg text-ink"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setViewMode("week")}
            className={`h-9 px-3 text-xs font-bold uppercase ${
              viewMode === "week"
                ? "bg-brand text-white"
                : "border border-border-strong bg-bg text-ink"
            }`}
          >
            Weekly
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 border border-border bg-bg p-4 sm:grid-cols-2 lg:grid-cols-6">
        <AdminSelect value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Calendar Statuses</option>
          {CALENDAR_STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, " ")}
            </option>
          ))}
        </AdminSelect>

        <AdminSelect value={author} onChange={(e) => setAuthor(e.target.value)}>
          <option value="">All Authors</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </AdminSelect>

        <AdminSelect
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </AdminSelect>

        <AdminSelect value={locale} onChange={(e) => setLocale(e.target.value)}>
          <option value="">All Languages</option>
          <option value="bn">Bengali (BN)</option>
          <option value="en">English (EN)</option>
        </AdminSelect>

        <AdminInput
          type="date"
          aria-label="Filter from date"
          value={customFrom}
          onChange={(e) => setCustomFrom(e.target.value)}
        />

        <AdminInput
          type="date"
          aria-label="Filter to date"
          value={customTo}
          onChange={(e) => setCustomTo(e.target.value)}
        />
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <div
          role="alert"
          className="border border-brand/40 bg-bg p-6 text-center"
        >
          <h2 className="font-serif text-lg font-bold text-ink">
            Unable to load calendar
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">{error}</p>
          <AdminButton
            type="button"
            variant="primary"
            className="mt-4"
            onClick={() => void loadEvents()}
          >
            Retry
          </AdminButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Calendar Grid */}
          <div className="lg:col-span-8">
            <div className="hidden border-t border-l border-border bg-surface lg:grid lg:grid-cols-7">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="border-r border-b border-border px-2 py-2 text-center text-[11px] font-bold tracking-wider text-ink-muted uppercase"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 lg:grid-cols-7 lg:gap-0 lg:border-l lg:border-border">
              {grid.cells.map((cell) => {
                const dayEvents = eventsByDay.get(cell.dateKey) ?? [];
                const isSelected = cell.dateKey === selectedDateKey;
                const isToday = cell.dateKey === initialDateKey;

                return (
                  <div
                    key={cell.dateKey}
                    className={`border border-border p-2 lg:min-h-[112px] lg:border-t-0 lg:border-l-0 ${
                      cell.inCurrentMonth ? "bg-bg" : "bg-surface/60 text-ink-muted"
                    } ${isSelected ? "ring-2 ring-brand ring-inset" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDateKey(cell.dateKey)}
                      className="flex w-full items-center justify-between text-left"
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center text-xs font-bold ${
                          isToday
                            ? "bg-brand text-white"
                            : "text-ink"
                        }`}
                      >
                        {cell.dayOfMonth}
                      </span>
                      <span className="text-[10px] text-ink-muted lg:hidden">
                        {cell.dateKey}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="font-mono text-[10px] font-bold text-brand">
                          {dayEvents.length}
                        </span>
                      )}
                    </button>

                    <div className="mt-1.5 space-y-1">
                      {dayEvents.slice(0, viewMode === "month" ? 2 : 6).map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => openEventModal(ev)}
                          className="block w-full truncate border-l-2 border-l-brand bg-surface px-1.5 py-1 text-left text-[11px] font-medium text-ink transition-colors hover:bg-surface-alt"
                        >
                          {ev.title?.en || ev.title?.bn || "Untitled"}
                        </button>
                      ))}
                      {viewMode === "month" && dayEvents.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setSelectedDateKey(cell.dateKey)}
                          className="text-[10px] font-bold text-brand hover:underline"
                        >
                          +{dayEvents.length - 2} more
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Day Agenda */}
          <aside className="border border-border bg-bg p-5 lg:col-span-4">
            <div className="border-b border-border pb-3">
              <h2 className="font-serif text-lg font-bold text-ink">
                Agenda · {selectedDateKey}
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                {selectedDayEvents.length} article
                {selectedDayEvents.length === 1 ? "" : "s"} on this date (Asia/Dhaka)
              </p>
            </div>

            {selectedDayEvents.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No articles on this date"
                  description="Select another date on the calendar or adjust your filters."
                />
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {selectedDayEvents.map((ev) => (
                  <li
                    key={ev.id}
                    className="space-y-2 border border-border bg-surface p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusBadge value={ev.status} />
                      <span className="font-mono text-[10px] font-bold text-ink-muted uppercase">
                        {ev.availableLocales.join("/") || "—"}
                      </span>
                    </div>
                    <div className="font-serif text-sm font-bold text-ink">
                      {ev.title?.en || ev.title?.bn || "Untitled"}
                    </div>
                    <div className="text-[11px] text-ink-secondary">
                      {ev.authorName} · {ev.categoryName}
                    </div>
                    <div className="text-[11px] text-ink-muted">
                      {ev.dateSource === "scheduledAt"
                        ? "Scheduled: "
                        : ev.dateSource === "publishedAt"
                          ? "Published: "
                          : "Updated: "}
                      {formatUtcToDhakaTime(ev.eventIso)}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <AdminButton
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => openEventModal(ev)}
                      >
                        Details / Schedule
                      </AdminButton>
                      <Link
                        href={`/admin/news/${ev.id}/edit`}
                        className="inline-flex h-8 items-center border border-border-strong bg-bg px-2.5 text-[11px] font-bold text-ink uppercase hover:border-brand hover:text-brand"
                      >
                        Edit
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}

      {/* Event Detail & Reschedule Modal */}
      {activeEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-event-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-lg border border-border-strong border-t-4 border-t-brand bg-bg p-6 shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <StatusBadge value={activeEvent.status} />
                <h3
                  id="calendar-event-title"
                  className="mt-2 font-serif text-xl font-bold text-ink"
                >
                  {activeEvent.title?.en || activeEvent.title?.bn || "Untitled"}
                </h3>
                {activeEvent.title?.bn && activeEvent.title?.en && (
                  <p className="mt-1 text-sm text-ink-secondary">
                    {activeEvent.title.bn}
                  </p>
                )}
              </div>
              <AdminButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setActiveEvent(null)}
              >
                Close
              </AdminButton>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-border py-3 text-xs">
              <div>
                <dt className="font-bold text-ink-muted uppercase">Author</dt>
                <dd className="mt-0.5 text-ink">{activeEvent.authorName}</dd>
              </div>
              <div>
                <dt className="font-bold text-ink-muted uppercase">Category</dt>
                <dd className="mt-0.5 text-ink">{activeEvent.categoryName}</dd>
              </div>
              <div>
                <dt className="font-bold text-ink-muted uppercase">Languages</dt>
                <dd className="mt-0.5 font-mono uppercase text-ink">
                  {activeEvent.availableLocales.join(", ") || "—"}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-ink-muted uppercase">
                  Date ({activeEvent.dateSource})
                </dt>
                <dd className="mt-0.5 text-ink">
                  {activeEvent.eventDateKey} ·{" "}
                  {formatUtcToDhakaTime(activeEvent.eventIso)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/admin/news/${activeEvent.id}/edit`}
                className="inline-flex h-9 items-center bg-brand px-4 text-xs font-bold text-white uppercase hover:bg-brand-dark"
              >
                Open in Editor
              </Link>
              {canSchedule &&
                (activeEvent.status === "PENDING_REVIEW" ||
                  activeEvent.status === "APPROVED") && (
                  <Link
                    href="/admin/review"
                    className="inline-flex h-9 items-center border border-border-strong px-4 text-xs font-bold text-ink uppercase hover:border-ink"
                  >
                    Open Review Queue
                  </Link>
                )}
              {activeEvent.status === "PUBLISHED" &&
                (activeEvent.slug.en || activeEvent.slug.bn) && (
                  <Link
                    href={
                      activeEvent.slug.en
                        ? `/en/news/${activeEvent.slug.en}`
                        : `/bn/news/${activeEvent.slug.bn}`
                    }
                    className="inline-flex h-9 items-center border border-border-strong px-4 text-xs font-bold text-ink uppercase hover:border-ink"
                  >
                    View Live Article
                  </Link>
                )}
            </div>

            {canSchedule &&
              (activeEvent.status === "APPROVED" ||
                activeEvent.status === "SCHEDULED") && (
                <form
                  onSubmit={handleReschedule}
                  className="mt-5 space-y-3 border-t border-border pt-4"
                >
                  <label className="block text-xs font-bold text-ink uppercase">
                    {activeEvent.status === "SCHEDULED"
                      ? "Reschedule Publication (Asia/Dhaka)"
                      : "Schedule Publication (Asia/Dhaka)"}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <AdminInput
                      type="datetime-local"
                      value={scheduleInput}
                      onChange={(e) => setScheduleInput(e.target.value)}
                      className="flex-1"
                    />
                    <AdminButton
                      type="submit"
                      variant="primary"
                      disabled={rescheduling}
                    >
                      {rescheduling ? "Saving..." : "Save Schedule"}
                    </AdminButton>
                  </div>
                </form>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
