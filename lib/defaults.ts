import type { CelebrationState, StarPoint } from '@/lib/types';

/**
 * Edit the text below to change what every visitor sees by default.
 * You can also personalise everything from the in-app "Personalize" studio
 * and share the generated link, no code changes needed.
 */
export const DEFAULT_STATE: CelebrationState = {
  recipient: 'My Brightest Star',
  sender: 'Muhammad Qasim',
  photoUrl: '',
  letter:
    'On this luminous December 25th, while the world celebrates winter lights, my heart celebrates the rarest gift ever given to this earth—you.\n\nYou carry a quiet magic that turns ordinary moments into golden memories, warms the coldest days, and makes everyone around you feel deeply valued.\n\nMay this new year of your life overflow with boundless joy, radiant health, bold adventures, and every secret wish your heart holds.',
  stars: [
    { title: 'Your Radiant Soul', prose: 'From the very first moment, your warmth and kindness illuminated every room you entered.' },
    { title: 'Effortless Grace', prose: 'You bring calm, beauty, and sincerity to even the simplest everyday moments.' },
    { title: 'Unforgettable Laughter', prose: 'Every shared laugh and late-night conversation becomes a treasure kept forever.' },
    { title: 'Born on December 25', prose: 'The brightest star of the winter solstice—a rare soul destined to shine.' },
    { title: 'Your Gentle Strength', prose: 'You face every season with courage, compassion, and an inspiring heart.' },
    { title: 'Endless Wonder', prose: 'May your upcoming journeys take you to breathtaking horizons and new dreams.' },
    { title: 'Always Cherished', prose: 'Today and across every tomorrow, you are celebrated beyond words.' },
  ],
  reasons: [
    'Your smile can turn an ordinary day into a good one.',
    'You listen with your whole heart.',
    'Your kindness asks for nothing in return.',
    'You keep going, even on the hard days.',
    'You make the people around you feel safe.',
    'There is only one you, and that is the best part.',
  ],
};

export function createDefaultState(): CelebrationState {
  return {
    ...DEFAULT_STATE,
    stars: DEFAULT_STATE.stars.map((star) => ({ ...star })),
    reasons: [...DEFAULT_STATE.reasons],
  };
}

export const CROWN_HEART_STARS: readonly StarPoint[] = [
  { x: 110, y: 155, roman: 'I' },
  { x: 185, y: 95, roman: 'II' },
  { x: 255, y: 145, roman: 'III' },
  { x: 320, y: 75, roman: 'IV' },
  { x: 385, y: 145, roman: 'V' },
  { x: 455, y: 95, roman: 'VI' },
  { x: 530, y: 155, roman: 'VII' },
];

export const LIMITS = {
  name: 60,
  letter: 4000,
  starTitle: 60,
  starProse: 220,
  reason: 140,
  reasonCount: 6,
  wish: 52,
  photo: 120_000,
} as const;

export const STORAGE_KEY = 'dec25_celebration_state_v2';

export const SECTION_IDS = {
  hero: 'actOneSection',
  stars: 'actTwoSection',
  box: 'actThreeSection',
  reasons: 'reasonsSection',
  cake: 'actFourSection',
  lanterns: 'actFiveSection',
} as const;
