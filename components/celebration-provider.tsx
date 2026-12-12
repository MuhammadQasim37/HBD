'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createDefaultState, STORAGE_KEY } from '@/lib/defaults';
import { CelestialAudioEngine } from '@/lib/audio';
import type { ObservatoryEngine } from '@/lib/observatory';
import { decodeState, sanitizeState } from '@/lib/state-codec';
import type { CelebrationState, HeartParticle } from '@/lib/types';

interface Effects {
  /** Fire at a screen position in pixels. */
  fireworkAt: (x: number, y: number, count?: number) => void;
  /** Fire at a fraction of the screen (0 to 1). */
  firework: (xFraction: number, yFraction: number, count?: number) => void;
  confetti: () => void;
  lantern: (text: string) => void;
  hearts: (count: number) => void;
}

interface CelebrationContextValue {
  state: CelebrationState;
  isGiftMode: boolean;
  hydrated: boolean;
  reducedMotion: boolean;
  giftOpened: boolean;
  openGift: () => void;
  previewDec25: boolean;
  togglePreviewDec25: () => void;
  applyState: (next: CelebrationState) => void;
  resetState: () => void;
  audio: CelestialAudioEngine;
  soundOn: boolean;
  toggleSound: () => boolean;
  ensureSound: () => void;
  fx: Effects;
  registerEngine: (engine: ObservatoryEngine | null) => void;
  hearts: HeartParticle[];
  removeHeart: (id: number) => void;
  toast: (message: string) => void;
  toastMessage: string;
  toastVisible: boolean;
}

const CelebrationContext = createContext<CelebrationContextValue | null>(null);

const HEART_ICONS = ['💖', '💗', '🌸', '✨', '🤍', '🌹'] as const;

export function useCelebration(): CelebrationContextValue {
  const value = useContext(CelebrationContext);
  if (!value) throw new Error('useCelebration must be used inside <CelebrationProvider>');
  return value;
}

export function CelebrationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CelebrationState>(createDefaultState);
  const [isGiftMode, setIsGiftMode] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);
  const [previewDec25, setPreviewDec25] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [hearts, setHearts] = useState<HeartParticle[]>([]);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const [audio] = useState(() => new CelestialAudioEngine());
  const engineRef = useRef<ObservatoryEngine | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const heartId = useRef(0);
  const reducedRef = useRef(false);
  const giftModeRef = useRef(false);

  // Read the shared link (or saved state) once, on the client only.
  useEffect(() => {
    let loaded: CelebrationState | null = null;
    let fromLink = false;

    const hash = window.location.hash;
    if (hash.startsWith('#data=')) {
      loaded = decodeState(hash.slice(6));
      fromLink = loaded !== null;
    }

    if (!loaded) {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          loaded = sanitizeState(parsed);
        }
      } catch {
        loaded = null;
      }
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedRef.current = reduced;
    giftModeRef.current = fromLink;

    if (loaded) setState(loaded);
    setIsGiftMode(fromLink);
    setReducedMotion(reduced);
    setHydrated(true);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const toast = useCallback((message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastVisible(false), 3400);
  }, []);

  const applyState = useCallback((next: CelebrationState) => {
    const clean = sanitizeState(next);
    setState(clean);
    if (!giftModeRef.current) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      } catch {
        // Storage can be blocked (private mode); the page still works.
      }
    }
  }, []);

  const resetState = useCallback(() => applyState(createDefaultState()), [applyState]);

  const toggleSound = useCallback(() => {
    const next = audio.isMuted;
    audio.setEnabled(next);
    setSoundOn(next);
    if (next) audio.playChimeCascade();
    return next;
  }, [audio]);

  const ensureSound = useCallback(() => {
    if (audio.isMuted) {
      audio.setEnabled(true);
      setSoundOn(true);
    }
  }, [audio]);

  const togglePreviewDec25 = useCallback(() => setPreviewDec25((current) => !current), []);

  const openGift = useCallback(() => setGiftOpened(true), []);

  const registerEngine = useCallback((engine: ObservatoryEngine | null) => {
    engineRef.current = engine;
  }, []);

  const removeHeart = useCallback((id: number) => {
    setHearts((current) => current.filter((heart) => heart.id !== id));
  }, []);

  const fx = useMemo<Effects>(
    () => ({
      fireworkAt: (x, y, count) => engineRef.current?.firework(x, y, count),
      firework: (xFraction, yFraction, count) => {
        const engine = engineRef.current;
        if (engine) engine.firework(engine.width * xFraction, engine.height * yFraction, count);
      },
      confetti: () => engineRef.current?.confetti(),
      lantern: (text) => engineRef.current?.lantern(text),
      hearts: (count) => {
        if (reducedRef.current) return;
        const created: HeartParticle[] = Array.from({ length: count }, () => {
          heartId.current += 1;
          return {
            id: heartId.current,
            icon: HEART_ICONS[Math.floor(Math.random() * HEART_ICONS.length)] ?? '💖',
            left: Math.random() * 94,
            size: 14 + Math.random() * 20,
            duration: 4 + Math.random() * 3,
            delay: Math.random() * 1.2,
            drift: (Math.random() - 0.5) * 120,
            spin: (Math.random() - 0.5) * 90,
          };
        });
        setHearts((current) => [...current, ...created].slice(-90));
      },
    }),
    [],
  );

  const value = useMemo<CelebrationContextValue>(
    () => ({
      state,
      isGiftMode,
      hydrated,
      reducedMotion,
      giftOpened,
      openGift,
      previewDec25,
      togglePreviewDec25,
      applyState,
      resetState,
      audio,
      soundOn,
      toggleSound,
      ensureSound,
      fx,
      registerEngine,
      hearts,
      removeHeart,
      toast,
      toastMessage,
      toastVisible,
    }),
    [
      state,
      isGiftMode,
      hydrated,
      reducedMotion,
      giftOpened,
      openGift,
      previewDec25,
      togglePreviewDec25,
      applyState,
      resetState,
      audio,
      soundOn,
      toggleSound,
      ensureSound,
      fx,
      registerEngine,
      hearts,
      removeHeart,
      toast,
      toastMessage,
      toastVisible,
    ],
  );

  return <CelebrationContext.Provider value={value}>{children}</CelebrationContext.Provider>;
}
