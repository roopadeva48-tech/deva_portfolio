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

const TURNAROUND_FRAMES = [
  '/assets/profile/turnaround/turn_0.png', // 0° Front
  '/assets/profile/turnaround/turn_1.png', // 45° Front-Left
  '/assets/profile/turnaround/turn_2.png', // 90° Left
  '/assets/profile/turnaround/turn_3.png', // 135° Back-Left
  '/assets/profile/turnaround/turn_4.png', // 180° Back
  '/assets/profile/turnaround/turn_5.png', // 225° Back-Right
  '/assets/profile/turnaround/turn_6.png', // 270° Right
  '/assets/profile/turnaround/turn_7.png', // 315° Front-Right
];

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
 * - "beanbag": Works on her laptop, looks up after 1 second to wave "Hi!" at the screen,
 *   then goes back to working on her laptop.
 * - "techstack": Spins a full 360° round on scroll, waves "Hi!", and then points/gestures
 *   through each tech stack item one by one with varied facial reactions (smile, thinking,
 *   winking, surprised), plus 360° drag rotation.
 */
export const ProfileGirl3D: React.FC<ProfileGirl3DProps> = ({
  variant,
  className = '',
  techTools = [],
  activeTechIndex = null,
  onActiveTechChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [frameIndex, setFrameIndex] = useState<number>(0);
  const [showGesturePose, setShowGesturePose] = useState<boolean>(false);
  const [hasDragged, setHasDragged] = useState<boolean>(false);
  const [isWavingHi, setIsWavingHi] = useState<boolean>(false);
  const [techIntroDone, setTechIntroDone] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const dragStateRef = useRef<{ dragging: boolean; startX: number; startFrame: number }>({
    dragging: false,
    startX: 0,
    startFrame: 0,
  });

  const onActiveTechChangeRef = useRef(onActiveTechChange);
  onActiveTechChangeRef.current = onActiveTechChange;

  // Preload all 3D poses & reaction portraits for flicker-free animation
  useEffect(() => {
    [
      BEANBAG_WORK_POSE,
      BEANBAG_HI_POSE,
      TECHSTACK_GESTURE_POSE,
      ...TURNAROUND_FRAMES,
      ...REACTION_FACES.map((r) => r.src),
    ].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Beanbag cycle: work on laptop -> after 1s look at screen & wave Hi -> return to work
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
      }, 2200);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started) {
            started = true;
            initialTimer = window.setTimeout(() => {
              triggerHiCycle();
              repeatInterval = window.setInterval(triggerHiCycle, 8500);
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

  // TechStack: Full 360° spin -> say Hi! -> spotlight each tech stack item one by one
  useEffect(() => {
    if (variant !== 'techstack') return;
    const el = containerRef.current;
    if (!el) return;

    const timers: number[] = [];
    let spotlightInterval: number | null = null;
    let hasPlayed = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayed) {
            hasPlayed = true;
            // 1. Full 360° spin around (0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 0)
            const fullSpin = [0, 1, 2, 3, 4, 5, 6, 7, 0];
            fullSpin.forEach((idx, step) => {
              const t = window.setTimeout(() => {
                setShowGesturePose(false);
                setFrameIndex(idx);
              }, step * 95);
              timers.push(t);
            });

            // 2. Wave "Hi!" right after completing the 360° spin
            const hiStart = fullSpin.length * 95 + 60;
            timers.push(
              window.setTimeout(() => {
                setIsWavingHi(true);
                setShowGesturePose(true);
              }, hiStart)
            );

            // 3. Begin spotlighting each tech stack item one by one ("look here, look there")
            const tourStart = hiStart + 1300;
            timers.push(
              window.setTimeout(() => {
                setIsWavingHi(false);
                setTechIntroDone(true);
                let currentIdx = 0;
                if (techTools.length > 0) {
                  onActiveTechChangeRef.current?.(0);
                  spotlightInterval = window.setInterval(() => {
                    currentIdx = (currentIdx + 1) % techTools.length;
                    onActiveTechChangeRef.current?.(currentIdx);
                  }, 1700);
                }
              }, tourStart)
            );
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach((t) => clearTimeout(t));
      if (spotlightInterval) clearInterval(spotlightInterval);
    };
  }, [variant, techTools.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (variant !== 'techstack') return;
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startFrame: frameIndex,
    };
    setHasDragged(true);
    setShowGesturePose(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setTilt({ rx: -ny * 7, ry: nx * 10 });

    if (variant !== 'techstack') return;
    if (!dragStateRef.current.dragging) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const step = Math.round(dx / 28);
    const nextIdx = ((dragStateRef.current.startFrame + step) % 8 + 8) % 8;
    setFrameIndex(nextIdx);
  };

  const handlePointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    dragStateRef.current.dragging = false;
    if (variant === 'techstack' && hasDragged) {
      window.setTimeout(() => {
        if (!dragStateRef.current.dragging) {
          setShowGesturePose(true);
        }
      }, 600);
    }
  };

  if (variant === 'beanbag') {
    return (
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => {
          setIsWavingHi(true);
          window.setTimeout(() => setIsWavingHi(false), 2200);
        }}
        style={{ perspective: 900 }}
        className={`relative w-full h-72 sm:h-80 md:h-96 flex items-center justify-center cursor-pointer select-none ${className}`}
      >
        <AnimatePresence>
          {isWavingHi && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.75, y: 6 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="absolute top-2 right-6 sm:right-10 z-30 bg-white/95 text-slate-900 px-3.5 py-1.5 rounded-2xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_#0284c7] font-doodle-heading text-base font-black pointer-events-none flex items-center gap-1.5"
            >
              <span>Hi!</span>
              <motion.span
                animate={{ rotate: [0, 22, -14, 22, 0] }}
                transition={{ duration: 0.9, repeat: Infinity }}
                className="inline-block origin-bottom-right"
              >
                👋
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          animate={{
            rotateX: tilt.rx,
            rotateY: tilt.ry,
            y: isWavingHi ? [0, -6, 0] : [0, -4, 0],
          }}
          transition={{
            rotateX: { type: 'spring', stiffness: 180, damping: 20 },
            rotateY: { type: 'spring', stiffness: 180, damping: 20 },
            y: { duration: isWavingHi ? 1.8 : 3.6, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="relative h-full w-full flex items-center justify-center pointer-events-none"
        >
          <img
            src={BEANBAG_WORK_POSE}
            alt="Devaroopa working on laptop on beanbag"
            className={`absolute h-full w-auto object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.28)] transition-opacity duration-300 ${
              isWavingHi ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <img
            src={BEANBAG_HI_POSE}
            alt="Devaroopa waving Hi from beanbag"
            className={`absolute h-full w-auto object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.28)] transition-opacity duration-300 ${
              isWavingHi ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </motion.div>
      </div>
    );
  }

  // Determine active tech tool & rotating facial reaction (smile, thinking, winking, surprised)
  const activeTool =
    techIntroDone && activeTechIndex !== null && techTools[activeTechIndex]
      ? techTools[activeTechIndex]
      : null;
  const activeReaction =
    activeTechIndex !== null ? REACTION_FACES[activeTechIndex % REACTION_FACES.length] : REACTION_FACES[0];

  // Subtle lean toward the row/col of the highlighted tech stack item ("look here, look there")
  const techRowTilt = activeTechIndex !== null ? (Math.floor(activeTechIndex / 4) - 1) * -4 : 0;
  const techColLean = activeTechIndex !== null ? ((activeTechIndex % 4) - 1.5) * 3 : 0;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 900 }}
      title="Drag horizontally to rotate 3D character"
      className={`relative w-full h-72 sm:h-80 md:h-96 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing select-none ${className}`}
    >
      {/* Animated Speech & Facial Reaction Callout ("Hi!" -> "Look at React!" with varied expressions) */}
      <AnimatePresence mode="wait">
        {isWavingHi ? (
          <motion.div
            key="tech-hi"
            initial={{ opacity: 0, scale: 0.7, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.75, y: 6 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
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
                animate={{ rotate: [0, 22, -14, 22, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="inline-block origin-bottom-right"
              >
                👋
              </motion.span>
            </span>
          </motion.div>
        ) : activeTool ? (
          <motion.div
            key={`tech-react-${activeTool.name}`}
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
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
      <div className="absolute bottom-4 w-36 h-5 rounded-full bg-slate-900/15 blur-xs pointer-events-none" />

      <motion.img
        key={showGesturePose ? 'gesture' : `turn-${frameIndex}`}
        src={showGesturePose ? TECHSTACK_GESTURE_POSE : TURNAROUND_FRAMES[frameIndex]}
        alt="Devaroopa 3D character showing tech stack"
        animate={{
          y: [0, -5, 0],
          rotateX: tilt.rx * 0.6 + techRowTilt,
          rotateY: tilt.ry * 0.6 + techColLean,
        }}
        transition={{
          y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
          rotateX: { type: 'spring', stiffness: 180, damping: 20 },
          rotateY: { type: 'spring', stiffness: 180, damping: 20 },
        }}
        className="relative z-10 h-[92%] w-auto object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.18)] pointer-events-none"
      />

      <span className="mt-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 pointer-events-none">
        ↔ Drag to rotate 360°
      </span>
    </div>
  );
};
