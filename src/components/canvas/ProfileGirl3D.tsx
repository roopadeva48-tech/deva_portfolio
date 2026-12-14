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

const FRONT_TURNAROUND_POSE = '/assets/profile/turnaround/turn_0.png';
const BACK_TURNAROUND_POSE = '/assets/profile/turnaround/turn_4.png';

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
 * Silky-smooth 60 FPS 3D Pixar-style character component:
 * - "beanbag": Works calmly on her laptop, smoothly raises her hand to wave "Hi!" after 1s,
 *   then lowers her hand back to work with a warm smile (zero background shift).
 * - "techstack": Performs a continuous 60 FPS 3D `preserve-3d` 360° spin (front + back),
 *   waves "Hi!", and spotlights each tech stack item one by one with varied facial reactions.
 */
export const ProfileGirl3D: React.FC<ProfileGirl3DProps> = ({
  variant,
  className = '',
  techTools = [],
  activeTechIndex = null,
  onActiveTechChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [spinYaw, setSpinYaw] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [showGesturePose, setShowGesturePose] = useState<boolean>(true);
  const [isWavingHi, setIsWavingHi] = useState<boolean>(false);
  const [techIntroDone, setTechIntroDone] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const dragStateRef = useRef<{ dragging: boolean; startX: number; startYaw: number }>({
    dragging: false,
    startX: 0,
    startYaw: 0,
  });

  const onActiveTechChangeRef = useRef(onActiveTechChange);
  onActiveTechChangeRef.current = onActiveTechChange;

  // Preload all poses & reaction portraits
  useEffect(() => {
    [
      BEANBAG_WORK_POSE,
      BEANBAG_HI_POSE,
      TECHSTACK_GESTURE_POSE,
      FRONT_TURNAROUND_POSE,
      BACK_TURNAROUND_POSE,
      ...REACTION_FACES.map((r) => r.src),
    ].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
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

  // TechStack: Continuous 60 FPS 360° 3D spin -> wave Hi! -> spotlight tech stack items
  useEffect(() => {
    if (variant !== 'techstack') return;
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;
    let hiTimer: number | null = null;
    let tourTimer: number | null = null;
    let spotlightInterval: number | null = null;
    let hasPlayed = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayed) {
            hasPlayed = true;
            setIsSpinning(true);
            setShowGesturePose(false);
            const startTime = performance.now();
            const spinDuration = 1300; // Continuous 1.3s 360° spin

            const runSpin = (now: number) => {
              const p = Math.min(1, (now - startTime) / spinDuration);
              const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
              setSpinYaw(eased * 360);

              if (p < 1) {
                rafId = requestAnimationFrame(runSpin);
              } else {
                setSpinYaw(0);
                setIsSpinning(false);
                setShowGesturePose(true);

                hiTimer = window.setTimeout(() => {
                  setIsWavingHi(true);
                }, 60);

                tourTimer = window.setTimeout(() => {
                  setIsWavingHi(false);
                  setTechIntroDone(true);
                  let currentIdx = 0;
                  if (techTools.length > 0) {
                    onActiveTechChangeRef.current?.(0);
                    spotlightInterval = window.setInterval(() => {
                      currentIdx = (currentIdx + 1) % techTools.length;
                      onActiveTechChangeRef.current?.(currentIdx);
                    }, 1800);
                  }
                }, 1400);
              }
            };

            rafId = requestAnimationFrame(runSpin);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      if (hiTimer) clearTimeout(hiTimer);
      if (tourTimer) clearTimeout(tourTimer);
      if (spotlightInterval) clearInterval(spotlightInterval);
    };
  }, [variant, techTools.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (variant !== 'techstack' || isSpinning) return;
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startYaw: spinYaw,
    };
    setShowGesturePose(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setTilt({ rx: -ny * 6, ry: nx * 8 });

    if (variant !== 'techstack' || !dragStateRef.current.dragging) return;
    const dx = e.clientX - dragStateRef.current.startX;
    setSpinYaw(dragStateRef.current.startYaw + dx * 1.1);
  };

  const handlePointerUp = () => {
    if (dragStateRef.current.dragging) {
      dragStateRef.current.dragging = false;
      setSpinYaw(0);
      setShowGesturePose(true);
    }
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    if (dragStateRef.current.dragging) {
      dragStateRef.current.dragging = false;
      setSpinYaw(0);
      setShowGesturePose(true);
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
          window.setTimeout(() => setIsWavingHi(false), 2400);
        }}
        style={{ perspective: 900 }}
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

        {/* Smooth single-motion crossfade between working and waving Hi */}
        <motion.div
          animate={{
            rotateX: tilt.rx,
            rotateY: tilt.ry,
            y: isWavingHi ? -5 : 0,
            scale: isWavingHi ? 1.015 : 1,
          }}
          transition={{
            type: 'spring',
            stiffness: 120,
            damping: 18,
          }}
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

  const techRowTilt = activeTechIndex !== null ? (Math.floor(activeTechIndex / 4) - 1) * -3.5 : 0;
  const techColLean = activeTechIndex !== null ? ((activeTechIndex % 4) - 1.5) * 2.5 : 0;
  const currentYaw = isSpinning || dragStateRef.current.dragging ? spinYaw : tilt.ry * 0.5 + techColLean;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1000 }}
      title="Drag horizontally to rotate 3D character"
      className={`relative w-full h-72 sm:h-80 md:h-96 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing select-none ${className}`}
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
      <div className="absolute bottom-4 w-36 h-5 rounded-full bg-slate-900/15 blur-xs pointer-events-none" />

      {/* Continuous 60fps double-sided 3D container (no discrete frame-flipping stutter) */}
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx * 0.45 + techRowTilt}deg) rotateY(${currentYaw}deg)`,
          transition: isSpinning || dragStateRef.current.dragging ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative z-10 h-[92%] w-full flex items-center justify-center pointer-events-none"
      >
        {/* Front Face (0° to 90°, 270° to 360°) */}
        <img
          src={showGesturePose ? TECHSTACK_GESTURE_POSE : FRONT_TURNAROUND_POSE}
          alt="Devaroopa 3D character showing tech stack"
          style={{ backfaceVisibility: 'hidden' }}
          className="absolute h-full w-auto object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.18)]"
        />

        {/* Back Face (90° to 270° — seamless 180° back view during 360° spin) */}
        <img
          src={BACK_TURNAROUND_POSE}
          alt="Devaroopa 3D character back view"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute h-full w-auto object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.18)]"
        />
      </div>

      <span className="mt-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 pointer-events-none">
        ↔ Drag to rotate 360°
      </span>
    </div>
  );
};
