import { DEFAULT_STATE, LIMITS } from '@/lib/defaults';
import type { CelebrationState } from '@/lib/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, fallback: string, max: number): string {
  return typeof value === 'string' && value.trim() ? value.slice(0, max) : fallback;
}

const SAFE_PHOTO = /^(https:\/\/|data:image\/(png|jpe?g|webp|gif);base64,)/i;

/**
 * Anything that arrives from a shared link or from storage is untrusted,
 * so every field is type-checked, trimmed to a safe length and defaulted.
 */
export function sanitizeState(raw: unknown): CelebrationState {
  const source = isRecord(raw) ? raw : {};
  const photo =
    typeof source.photoUrl === 'string' && source.photoUrl.length <= LIMITS.photo && SAFE_PHOTO.test(source.photoUrl)
      ? source.photoUrl
      : '';

  const reasons = Array.isArray(source.reasons)
    ? source.reasons
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .slice(0, LIMITS.reasonCount)
        .map((item) => item.slice(0, LIMITS.reason))
    : [];

  const rawStars: unknown[] = Array.isArray(source.stars) ? source.stars : [];

  return {
    recipient: cleanText(source.recipient, DEFAULT_STATE.recipient, LIMITS.name),
    sender: cleanText(source.sender, DEFAULT_STATE.sender, LIMITS.name),
    photoUrl: photo,
    letter: cleanText(source.letter, DEFAULT_STATE.letter, LIMITS.letter),
    stars: DEFAULT_STATE.stars.map((fallback, index) => {
      const candidate = rawStars[index];
      const star = isRecord(candidate) ? candidate : {};
      return {
        title: cleanText(star.title, fallback.title, LIMITS.starTitle),
        prose: cleanText(star.prose, fallback.prose, LIMITS.starProse),
      };
    }),
    reasons: reasons.length > 0 ? reasons : [...DEFAULT_STATE.reasons],
  };
}

export function encodeState(state: CelebrationState): string {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeState(encoded: string): CelebrationState | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!isRecord(parsed) || typeof parsed.recipient !== 'string') return null;
    return sanitizeState(parsed);
  } catch {
    return null;
  }
}

export function buildShareUrl(state: CelebrationState): string {
  return `${window.location.origin}${window.location.pathname}#data=${encodeState(sanitizeState(state))}`;
}
