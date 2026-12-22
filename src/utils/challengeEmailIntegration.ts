import type { CategoryPerformance } from './challengeScoring';

export async function submitChallengeEmail(data: {
  email: string;
  name: string;
  score: number;
  tier: string;
  categoryPerformance: CategoryPerformance[];
  certificateId: string;
  optedIntoNewsletter: boolean;
}): Promise<{ success: boolean }> {
  // Fire both in parallel — fire-and-forget, never block UX
  const webhookUrl = import.meta.env.VITE_CHALLENGE_EMAIL_WEBHOOK_URL;
  const sheetsUrl = import.meta.env.VITE_SHEETS_WEBHOOK_URL;

  const weakest = [...data.categoryPerformance].sort((a, b) => a.percentage - b.percentage)[0];

  const emailPromise = webhookUrl
    ? fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          first_name: data.name,
          tags: ['bms-challenge', `score-tier-${data.tier.toLowerCase().replace(/ /g, '-')}`],
          fields: {
            challenge_score: data.score,
            challenge_tier: data.tier,
            certificate_id: data.certificateId,
            weakest_area: weakest?.label ?? '',
            opted_into_newsletter: data.optedIntoNewsletter,
          },
        }),
        signal: AbortSignal.timeout(5000),
      }).catch(() => null)
    : Promise.resolve(null);

  const sheetsPromise = sheetsUrl
    ? fetch(sheetsUrl, {
        method: 'POST',
        // Apps Script cannot answer a CORS preflight, and application/json triggers one, so the
        // browser would drop the request. text/plain is sent directly; the script parses the JSON.
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        keepalive: true,
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          score: data.score,
          tier: data.tier,
          opted_in: data.optedIntoNewsletter,
          timestamp: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(20000),
      }).then(async res => {
        const reply = await res.json() as { status?: string; message?: string };
        if (!res.ok || reply.status !== 'ok') throw new Error(reply.message ?? `HTTP ${res.status}`);
      })
    : Promise.resolve(null);

  try {
    await Promise.all([emailPromise, sheetsPromise]);
    return { success: true };
  } catch (err) {
    console.error('Challenge result was not saved:', err);
    return { success: false };
  }
}
