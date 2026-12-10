// Gemensamt för "Skicka till alla" i admin och det automatiska torsdagsutskicket.

import { getNewsletterLog, getWines, saveNewsletterLog, type NewsletterSend } from "./blob";
import { newSinceLast, newsletterContent, sendBroadcast } from "./newsletter";
import { swedishToday, temporaryReleases } from "./temporaryReleases";

export async function weeklyNewsletter() {
  const [wines, log] = await Promise.all([getWines(), getNewsletterLog()]);
  const { upcoming } = temporaryReleases(wines, swedishToday());
  return { upcoming, log, fresh: newSinceLast(upcoming, log[0]?.wineIds), content: upcoming.length ? newsletterContent(upcoming) : null };
}

/** Skickar veckobrevet om det finns kommande släpp, och loggar utskicket. */
export async function sendWeekly(trigger: NewsletterSend["trigger"], requireNew: boolean): Promise<string> {
  const { upcoming, log, fresh, content } = await weeklyNewsletter();
  if (!content) return "Inga kommande släpp, inget skickat.";
  if (requireNew && !fresh.length) return "Inga nya viner sedan förra utskicket, inget skickat.";
  const { id } = await sendBroadcast(content);
  const entry: NewsletterSend = { sentAt: new Date().toISOString(), subject: content.subject, broadcastId: id, wineIds: upcoming.flatMap((r) => r.wines.map((w) => w.id)), trigger };
  await saveNewsletterLog([entry, ...log].slice(0, 52));
  return `Skickat: ${content.subject}`;
}
