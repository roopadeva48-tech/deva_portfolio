import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export interface TechToolRef {
  initial: string;
  name: string;
}

interface ProfileGirl3DProps {
  variant: 'beanbag' | 'techstack';
  className?: string;
  techTools?: TechToolRef[];
  activeTechIndex?: number | null;
  onActiveTechChange?: (index: number | null) => void;
}

const REACTION_FACES = [
  { id: 'happy', src: '/assets/profile/expressions/happy.png', verb: 'Check out' },
  { id: 'thinking', src: '/assets/profile/expressions/thinking.png', verb: 'Building with' },
  { id: 'winking', src: '/assets/profile/expressions/winking.png', verb: 'Love using' },
  { id: 'surprised', src: '/assets/profile/expressions/surprised.png', verb: 'Look at' },
] as const;

const TECHSTACK_GESTURE_POSE = '/assets/profile/girl_techstack_3d.png';
const BEANBAG_WORK_POSE = '/assets/profile/girl_beanbag_3d.png';
const BEANBAG_HI_POSE = '/assets/profile/girl_beanbag_hi_3d.png';

/**
 * Animated 3D Pixar-style character component:
 * - "beanbag": Works calmly on her laptop, smoothly raises her hand to wave "Hi!" after 1s,
 *   then lowers her hand back to work.
 * - "techstack": Stands gesturing toward the tech stack, greets with "Hi!", and continuously
 *   highlights each item row by row (Row 1 -> Row 2 -> Row 3) with varied facial reactions.
 */
export const ProfileGirl3D: React.FC<ProfileGirl3DProps> = ({
  variant,
  className = '',
  techTools = [],
  activeTechIndex = null,
  onActiveTechChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isWavingHi, setIsWavingHi] = useState<boolean>(false);
  const [techIntroDone, setTechIntroDone] = useState<boolean>(false);

  const onActiveTechChangeRef = useRef(onActiveTechChange);
  onActiveTechChangeRef.current = onActiveTechChange;

  // Preload all poses & reaction portraits
  useEffect(() => {
    [BEANBAG_WORK_POSE, BEANBAG_HI_POSE, TECHSTACK_GESTURE_POSE, ...REACTION_FACES.map((r) => r.src)].forEach(
      (src) => {
        const img = new Image();
        img.src = src;
      }
    );
  }, []);

  // Beanbag cycle: work on laptop -> after 1s smoothly wave Hi -> lower hand & keep working
  useEffect(() => {
    if (variant !== 'beanbag') return;
    const el = containerRef.current;
    if (!el) return;

    let initialTimer: number | null = null;
    let returnTimer: number | null = null;
    let repeatInterval: number | null = null;
    let started = false;

    const triggerHiCycle = () => {
      setIsWavingHi(true);
      if (returnTimer) clearTimeout(returnTimer);
      returnTimer = window.setTimeout(() => {
        setIsWavingHi(false);
      }, 2400);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started) {
            started = true;
            initialTimer = window.setTimeout(() => {
              triggerHiCycle();
              repeatInterval = window.setInterval(triggerHiCycle, 9000);
            }, 1000);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (initialTimer) clearTimeout(initialTimer);
      if (returnTimer) clearTimeout(returnTimer);
      if (repeatInterval) clearInterval(repeatInterval);
    };
  }, [variant]);

  // TechStack: Greet briefly then continuously highlight Row 1 -> Row 2 -> Row 3 one by one
  useEffect(() => {
    if (variant !== 'techstack') return;
    const el = containerRef.current;
    if (!el) return;

    let tourTimer: number | null = null;
    let spotlightInterval: number | null = null;
    let hasPlayed = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayed) {
            hasPlayed = true;
            setIsWavingHi(true);

            tourTimer = window.setTimeout(() => {
              setIsWavingHi(false);
              setTechIntroDone(true);
              let currentIdx = 0;
              if (techTools.length > 0) {
                onActiveTechChangeRef.current?.(0);
                spotlightInterval = window.setInterval(() => {
                  currentIdx = (currentIdx + 1) % techTools.length;
                  onActiveTechChangeRef.current?.(currentIdx);
                }, 1450);
              }
            }, 1100);
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (tourTimer) clearTimeout(tourTimer);
      if (spotlightInterval) clearInterval(spotlightInterval);
    };
  }, [variant, techTools.length]);

  if (variant === 'beanbag') {
    return (
      <div
        ref={containerRef}
        onClick={() => {
          setIsWavingHi(true);
          window.setTimeout(() => setIsWavingHi(false), 2400);
        }}
        className={`relative w-full h-72 sm:h-80 md:h-96 flex items-center justify-center cursor-pointer select-none ${className}`}
      >
        <AnimatePresence>
          {isWavingHi && (
            <motion.div
              initial={{ opacity: 0, scale: 0.75, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 6 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="absolute top-2 right-6 sm:right-10 z-30 bg-white/95 text-slate-900 px-3.5 py-1.5 rounded-2xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_#0284c7] font-doodle-heading text-base font-black pointer-events-none flex items-center gap-1.5"
            >
              <span>Hi!</span>
              <motion.span
                animate={{ rotate: [0, 20, -12, 20, 0] }}
                transition={{ duration: 0.85, repeat: Infinity }}
                className="inline-block origin-bottom-right"
              >
                👋
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          animate={{ y: isWavingHi ? -4 : 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          className="relative h-full w-full flex items-center justify-center pointer-events-none"
        >
          <img
            src={BEANBAG_WORK_POSE}
            alt="Devaroopa working on laptop on beanbag"
            className={`absolute h-full w-auto object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.28)] transition-opacity duration-500 ease-in-out ${
              isWavingHi ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <img
            src={BEANBAG_HI_POSE}
            alt="Devaroopa waving Hi from beanbag"
            className={`absolute h-full w-auto object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.28)] transition-opacity duration-500 ease-in-out ${
              isWavingHi ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </motion.div>
      </div>
    );
  }

  const activeTool =
    techIntroDone && activeTechIndex !== null && techTools[activeTechIndex]
      ? techTools[activeTechIndex]
      : null;
  const activeReaction =
    activeTechIndex !== null ? REACTION_FACES[activeTechIndex % REACTION_FACES.length] : REACTION_FACES[0];

  // Subtle vertical shift matching Row 1 / Row 2 / Row 3
  const rowOffsetY = activeTechIndex !== null ? (Math.floor(activeTechIndex / 4) - 1) * 6 : 0;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-72 sm:h-80 md:h-96 flex flex-col items-center justify-center select-none ${className}`}
    >
      <AnimatePresence mode="wait">
        {isWavingHi ? (
          <motion.div
            key="tech-hi"
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 4 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="absolute top-1 right-2 sm:right-4 z-30 flex items-center gap-2 bg-white/95 border-2 border-slate-900 rounded-2xl px-3 py-1.5 shadow-[3px_3px_0px_0px_#0284c7] pointer-events-none"
          >
            <img
              src={REACTION_FACES[0].src}
              alt="Smiling"
              className="w-9 h-9 rounded-full object-cover object-top bg-sky-50 border border-slate-200"
            />
            <span className="font-doodle-heading text-sm font-black text-slate-900 flex items-center gap-1">
              <span>Hi! Look at my stack</span>
              <motion.span
                animate={{ rotate: [0, 20, -12, 20, 0] }}
                transition={{ duration: 0.85, repeat: Infinity }}
                className="inline-block origin-bottom-right"
              >
                👋
              </motion.span>
            </span>
          </motion.div>
        ) : activeTool ? (
          <motion.div
            key={`tech-react-${activeTool.name}`}
            initial={{ opacity: 0, scale: 0.85, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: -4 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="absolute top-1 right-1 sm:right-3 z-30 flex items-center gap-2 bg-white/95 border-2 border-slate-900 rounded-2xl px-2.5 py-1.5 shadow-[3px_3px_0px_0px_#0284c7] pointer-events-none"
          >
            <img
              src={activeReaction.src}
              alt={activeReaction.id}
              className="w-9 h-9 rounded-full object-cover object-top bg-sky-50 border border-slate-200"
            />
            <div className="text-left pr-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-600 leading-none">
                {activeReaction.verb}
              </div>
              <div className="font-doodle-heading text-sm font-black text-slate-900 leading-tight">
                {activeTool.name} →
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Subtle floor shadow */}
      <div className="absolute bottom-3 w-36 h-5 rounded-full bg-slate-900/15 blur-xs pointer-events-none" />

      <motion.img
        src={TECHSTACK_GESTURE_POSE}
        alt="Devaroopa 3D character showing tech stack"
        animate={{ y: [rowOffsetY - 4, rowOffsetY + 4, rowOffsetY - 4] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 h-[94%] w-auto object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.18)] pointer-events-none"
      />
    </div>
  );
};
