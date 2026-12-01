// functions/api/partner-response.js
// LegalTOOL.IO — Partner Questionnaire intake.
// Receives a POST from /partner and creates a row in the
// "LegalTOOL.IO — Partner Responses" Notion database, then (optionally)
// posts a Slack alert to #proj-legaltool. Same fire-and-forget pattern as
// the LifeScan /api/register function: a failure never blocks the user.
//
// Required Cloudflare Pages env vars (Settings > Environment variables):
//   NOTION_TOKEN          – Notion internal-integration token with access to the DB
//   PARTNER_DB_ID         – Notion database id (defaults below if unset)
// Optional:
//   SLACK_BOT_TOKEN       – posts a heads-up to Slack
//   SLACK_PARTNER_CHANNEL – channel id/name (default '#proj-legaltool')

const NOTION_VERSION = '2022-06-28';
const DEFAULT_DB_ID = 'f4ed8eb8d47d4c10a1e0fe4ba4b1a711'; // LegalTOOL.IO — Partner Responses

const QUESTION_LABELS = {
  q1: 'Q1 - Scope & positioning',
  q2: 'Q2 - First use cases',
  q3: 'Q3 - Review standard',
  q4: 'Q4 - Lawyer network',
  q5: 'Q5 - Liability/insurance/terms',
  q6: 'Q6 - Jurisdiction & traps',
  q7: 'Q7 - Your role',
  q8: 'Q8 - Red lines',
};

const QUESTION_TEXT = {
  q1: 'Q1 · Scope & safe positioning — Is the "tools + information, reviewed by a qualified lawyer, never legal advice" line drawn correctly? What wording, disclaimers or engagement structure would you insist on?',
  q2: 'Q2 · First use cases — Which document types should we lead with for HK/SG founders and SMEs (NDAs, employment, leases, founder/SHAs, supplier terms, T&Cs)?',
  q3: 'Q3 · The review standard — What must "lawyer-reviewed" guarantee, and what should the AI never be allowed to assert on its own?',
  q4: 'Q4 · The lawyer network — What makes a good panel lawyer, how should they be vetted, and what would make you comfortable putting your name alongside theirs?',
  q5: 'Q5 · Liability, insurance & terms — What structure protects the lawyers, the platform and the client (PI insurance, engagement letters, limitation of liability, conflicts)?',
  q6: 'Q6 · Jurisdiction & regulatory traps — Which APAC jurisdictions are cleanest to start in, and which carry unauthorised-practice or advertising landmines?',
  q7: 'Q7 · Your role — Advisor, co-founder, or chair of a legal advisory board? What involvement would make this worth your time?',
  q8: 'Q8 · Red lines — What must LegalTOOL.IO never do?',
};

export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    const data = await request.json().catch(() => ({}));

    // Honeypot: silently accept and drop bots.
    if (data.company_hp) return json({ ok: true });

    if (!env.NOTION_TOKEN) return json({ ok: false, error: 'server_not_configured' }, 500);

    const name = (data.name || '').toString().trim() || 'Unknown respondent';
    const email = (data.email || '').toString().trim();
    const role = (data.role || '').toString().trim();
    const validRoles = ['Advisor', 'Co-founder', 'Advisory board chair', 'Undecided'];
    const dbId = env.PARTNER_DB_ID || DEFAULT_DB_ID;
    const today = new Date().toISOString().slice(0, 10);

    // --- Short, scannable properties for the table view ---
    const properties = {
      'Respondent': { title: [{ type: 'text', text: { content: `${name} — ${today}` } }] },
      'Status': { select: { name: 'New' } },
      'Source': { rich_text: rt('Website /partner') },
    };
    if (email) properties['Email'] = { email };
    if (validRoles.includes(role)) properties['Role Interest'] = { select: { name: role } };
    for (const key of Object.keys(QUESTION_LABELS)) {
      if (data[key]) properties[QUESTION_LABELS[key]] = { rich_text: rt(data[key]) };
    }

    // --- Full, untruncated Q&A in the page body ---
    const children = [{
      object: 'block', type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: `Partner questionnaire response${email ? ' · ' + email : ''}${role ? ' · interested as ' + role : ''}` } }],
        icon: { emoji: '🤝' }, color: 'blue_background',
      },
    }];
    for (const key of Object.keys(QUESTION_LABELS)) {
      children.push({
        object: 'block', type: 'heading_3',
        heading_3: { rich_text: [{ type: 'text', text: { content: QUESTION_TEXT[key] } }] },
      });
      const ans = (data[key] || '').toString().trim() || '(no answer)';
      for (const chunk of chunkText(ans, 1900)) {
        children.push({
          object: 'block', type: 'paragraph',
          paragraph: { rich_text: [{ type: 'text', text: { content: chunk } }] },
        });
      }
    }

    const res = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.NOTION_TOKEN}`,
        'Notion-Version': NOTION_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ parent: { database_id: dbId }, properties, children }),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error('Notion error', res.status, detail);
      // Surface the upstream status (never the token) so the next failure is
      // diagnosable from the response instead of an opaque gateway 502.
      return json({ ok: false, error: 'notion_failed', notion_status: res.status }, 502);
    }

    // Optional Slack heads-up (never blocks the response)
    if (env.SLACK_BOT_TOKEN) {
      const channel = env.SLACK_PARTNER_CHANNEL || '#proj-legaltool';
      context.waitUntil(
        fetch('https://slack.com/api/chat.postMessage', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${env.SLACK_BOT_TOKEN}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel,
            text: `🤝 New LegalTOOL.IO partner response from *${name}*${email ? ` (${email})` : ''}${role ? ` — interested as *${role}*` : ''}. New row in the Partner Responses DB.`,
          }),
        }).catch(() => {})
      );
    }

    return json({ ok: true });
  } catch (err) {
    console.error('partner-response error', err);
    return json({ ok: false, error: 'unexpected' }, 500);
  }
}

// Reject non-POST methods cleanly.
export async function onRequest(context) {
  if (context.request.method === 'POST') return onRequestPost(context);
  return json({ ok: false, error: 'method_not_allowed' }, 405);
}

const clip = (s, n) => (s && s.length > n ? s.slice(0, n - 1) + '…' : (s || ''));
const rt = (s) => (s ? [{ type: 'text', text: { content: clip(String(s), 1900) } }] : []);
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
}
function chunkText(s, n) {
  const out = [];
  for (let i = 0; i < s.length; i += n) out.push(s.slice(i, i + n));
  return out.length ? out : [''];
}
