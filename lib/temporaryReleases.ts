// Naturvin i Systembolagets tillfälliga sortiment, grupperat per säljstart.
// Kommande släpp och de som släpptes de senaste RECENT_DAYS dagarna visas.

import type { Wine } from "./blob";

export const RECENT_DAYS = 14;

export type Release = { date: string; wines: Wine[] };

/** Dagens datum i svensk tid (YYYY-MM-DD). */
export function swedishToday(now = new Date()): string {
  return now.toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" });
}

/** Kommande släpp (äldst först) och nyss släppta (nyast först). today är YYYY-MM-DD. */
export function temporaryReleases(wines: Wine[], today: string): { upcoming: Release[]; recent: Release[] } {
  const from = new Date(Date.parse(today) - RECENT_DAYS * 86_400_000).toISOString().slice(0, 10);
  const byDate = new Map<string, Wine[]>();
  for (const w of wines) {
    if (!w.published || !w.sbTemporary || !w.sbLaunchDate || w.sbLaunchDate < from) continue;
    byDate.set(w.sbLaunchDate, [...(byDate.get(w.sbLaunchDate) ?? []), w]);
  }
  const releases = [...byDate].map(([date, ws]) => ({ date, wines: ws.sort((a, b) => Number(a.price) - Number(b.price)) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    upcoming: releases.filter((r) => r.date >= today),
    recent: releases.filter((r) => r.date < today).reverse(),
  };
}

/** "fredag 11 december" */
export function releaseDay(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("sv-SE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Stockholm" });
}
