import type { Selection } from "@/components/Focus";
import { useCallback, useEffect, useRef, useState } from "react";
import { groupsApi, sessionsApi } from "@/api/endpoints";
import type { Group, Session } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, Clock3, History, RefreshCw, Trash2 } from "lucide-react";

function formatDateTime(iso: string): string {
    const utcString = iso.endsWith("Z") || iso.includes("+") ? iso : iso + "Z";
    return new Date(utcString).toLocaleString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatDuration(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}ч ${m}м`;
    if (m > 0) return `${m}м ${s}с`;
    return `${s}с`;
}

function findGroupForResource(name: string, source: Group[]) {
    return source.filter(g => !g.isDeleted).flatMap(group => group.tasks
        .filter(t => t.isEnabled && (t.processName === name || (name.startsWith("website:") &&
            t.processName.startsWith("website:") && name.endsWith("." + t.processName.slice(8)))))
        .map(task => ({ group, task }))).sort((a,b) => b.task.processName.length - a.task.processName.length)[0];
}

export function SessionsPage({ selection, applicationsRevision }: { selection?: Selection; applicationsRevision: number }) {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const request = useRef<AbortController | null>(null);

    const load = useCallback(async () => {
        request.current?.abort();
        const controller = new AbortController();
        request.current = controller;
        const { signal } = controller;
        setLoading(true);
        setError(null);
        try {
            const now = selection ? new Date(selection.day + "T00:00:00") : new Date();
            const from = new Date(now);
            if (selection) now.setDate(now.getDate() + 1);
            else from.setDate(from.getDate() - 30);
            const [ss, gs] = await Promise.all([
                sessionsApi.getRange(from.toISOString(), now.toISOString(), signal),
                groupsApi.getAll(signal),
            ]);
            if (signal.aborted) return;
            setSessions(selection ? ss.filter(row => {
                const stamp = Date.parse(row.startedAt.endsWith("Z") ? row.startedAt : row.startedAt + "Z");
                return stamp >= from.getTime() && stamp < now.getTime() &&
                    selection.groups.includes(findGroupForResource(row.processName, gs)?.group.id ?? "") &&
                    (!selection.resource || row.processName === selection.resource);
            }) : ss);
            setGroups(gs);
        } catch (e) {
            if (!signal.aborted) setError(e instanceof Error ? e.message : "Ошибка загрузки");
        } finally {
            if (!signal.aborted) setLoading(false);
        }
    }, [selection]);

    useEffect(() => {
        void load();
        return () => request.current?.abort();
    }, [applicationsRevision, load]);

    async function handleDelete(id: string) {
        if (!confirm("Удалить эту сессию?")) return;
        try {
            await sessionsApi.remove(id);
            setSessions((prev) => prev.filter((s) => s.id !== id));
        } catch (e) {
            setError(e instanceof Error ? e.message : "Ошибка удаления");
        }
    }

    if (loading) {
        return <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted-foreground sm:px-6 sm:py-8">Загрузка...</div>;
    }

    return (
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
            <header className="flex flex-wrap items-end justify-between gap-5">
                <div className="min-w-0 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        <History className="size-4" aria-hidden="true" />
                        История активности
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Сессии</h1>
                    <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                        <span>Период: {selection ? selection.day : "30 дней"}</span>
                    </p>
                </div>
                <Button variant="outline" size="sm" className="h-9 gap-2 rounded-lg px-3" onClick={load}>
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Обновить
                </Button>
            </header>

            {error && (
                <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
            )}

            <Card className="gap-0 rounded-2xl border border-border py-0 ring-0">
                <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-6 sm:py-5">
                    <div className="space-y-1">
                        <CardTitle className="text-base font-semibold">История сессий</CardTitle>
                        <p className="text-sm text-muted-foreground">Приложения и сайты за выбранный период</p>
                    </div>
                    <span className="rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                        Всего: {sessions.length} сессий
                    </span>
                </CardHeader>
                <CardContent className="px-4 py-4 sm:px-6 sm:py-5">
                    {sessions.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-12 text-center">
                            <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                                <History className="size-5" aria-hidden="true" />
                            </span>
                            <p className="text-sm text-muted-foreground">Сессий за период нет</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {sessions.map((s) => {
                                const rule = findGroupForResource(s.processName, groups);
                                const group = rule?.group;
                                return (
                                    <div
                                        key={s.id}
                                        className={`flex min-w-0 flex-col gap-4 rounded-xl border px-4 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${s.isActive ? "border-primary/30 bg-accent/40" : "border-border bg-background/40 hover:bg-muted/50"}`}
                                    >
                                        <div className="flex min-w-0 flex-1 items-start gap-3">
                                            <span
                                                className="mt-1.5 size-2.5 shrink-0 rounded-full bg-muted-foreground"
                                                style={{ backgroundColor: group?.color }}
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0 space-y-1">
                                                <div className="break-words text-sm font-semibold">
                                                    {group?.name ?? "Без группы"}
                                                </div>
                                                <div className="break-words text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                                                    {s.processName.replace(/^website:/, "")} {rule && `· правило: ${rule.task.processName.replace(/^website:/, "")}`}
                                                </div>
                                                <div className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                                                    <CalendarDays className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                                                    <span>
                                                        {formatDateTime(s.startedAt)} —{" "}
                                                        {s.endedAt ? formatDateTime(s.endedAt) : formatDateTime(s.lastHeartbeatAt)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3 pl-[22px] sm:justify-end sm:pl-0">
                                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                                                <Clock3 className="size-4 text-muted-foreground" aria-hidden="true" />
                                                {formatDuration(s.accumulatedSeconds)}
                                            </span>
                                            {s.isActive && (
                                                <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
                                                    открыта
                                                </span>
                                            )}
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="ml-auto size-9 text-muted-foreground hover:bg-destructive/10 hover:text-destructive sm:ml-0"
                                                onClick={() => handleDelete(s.id)}
                                                disabled={s.isActive}
                                                title={s.isActive ? "Нельзя удалить активную" : "Удалить"}
                                                aria-label={s.isActive ? "Нельзя удалить активную сессию" : "Удалить сессию"}
                                            >
                                                <Trash2 className="size-4" aria-hidden="true" />
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
