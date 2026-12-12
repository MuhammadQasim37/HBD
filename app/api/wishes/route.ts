import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const MAX_WISH = 52;
const MAX_NAME = 60;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function webhookTarget(): URL | null {
  const raw = process.env.WISH_WEBHOOK_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

/**
 * Receives a lantern wish and forwards it to an optional automation webhook
 * (n8n or Make.com), which can append a row to Google Sheets.
 * Without WISH_WEBHOOK_URL the wish is accepted and simply not stored.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  if (!isRecord(body) || typeof body.wish !== 'string') {
    return NextResponse.json({ ok: false, error: 'A "wish" string is required' }, { status: 400 });
  }

  const wish = body.wish.trim().slice(0, MAX_WISH);
  const recipient = typeof body.recipient === 'string' ? body.recipient.trim().slice(0, MAX_NAME) : '';
  if (!wish) {
    return NextResponse.json({ ok: false, error: 'The wish is empty' }, { status: 400 });
  }

  const target = webhookTarget();
  if (!target) {
    return NextResponse.json({ ok: true, forwarded: false }, { status: 202 });
  }

  try {
    const response = await fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        wish,
        recipient,
        sentAt: new Date().toISOString(),
        source: 'birthday-celebration',
      }),
      signal: AbortSignal.timeout(5000),
    });
    return NextResponse.json({ ok: response.ok, forwarded: response.ok }, { status: response.ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ ok: false, forwarded: false }, { status: 502 });
  }
}
