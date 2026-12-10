import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileGirl3DProps {
  variant: 'beanbag' | 'techstack';
  className?: string;
}

type ExpressionId = 'happy' | 'surprised' | 'thinking' | 'winking' | 'sad';

const EXPRESSIONS: { id: ExpressionId; label: string; src: string; caption: string }[] = [
  { id: 'happy', label: 'Happy', src: '/assets/profile/expressions/happy.png', caption: 'Excited to build!' },
  { id: 'surprised', label: 'Surprised', src: '/assets/profile/expressions/surprised.png', caption: 'Whoa, cool tech!' },
  { id: 'thinking', label: 'Thinking', src: '/assets/profile/expressions/thinking.png', caption: 'Designing in 3D...' },
  { id: 'winking', label: 'Winking', src: '/assets/profile/expressions/winking.png', caption: 'Got it covered!' },
  { id: 'sad', label: 'Sad', src: '/assets/profile/expressions/sad.png', caption: 'Missing a semicolon...' },
];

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

const TECHSTACK_GESTURE_POSE = '/assets/profile/girl_techstack_3d.png';

/**
 * Animated Pixar-style 3D character turnaround, pose & interactive facial expressions.
 * Uses the exact 8-angle 3D character design and 5 facial expressions with transparent backgrounds.
 */
export const ProfileGirl3D: React.FC<ProfileGirl3DProps> = ({
  variant,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [frameIndex, setFrameIndex] = useState<number>(variant === 'techstack' ? 4 : 0);
  const [showGesturePose, setShowGesturePose] = useState<boolean>(false);
  const [hasDragged, setHasDragged] = useState<boolean>(false);
  const [activeExpression, setActiveExpression] = useState<ExpressionId | null>(null);
  const dragStateRef = useRef<{ dragging: boolean; startX: number; startFrame: number }>({
    dragging: false,
    startX: 0,
    startFrame: 0,
  });

  // Preload all turnaround frames, gesture pose, and expression portraits
  useEffect(() => {
    TURNAROUND_FRAMES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    const gestureImg = new Image();
    gestureImg.src = TECHSTACK_GESTURE_POSE;
    EXPRESSIONS.forEach((exp) => {
      const img = new Image();
      img.src = exp.src;
    });
  }, []);

  // Scroll-triggered 3D rotation when user moves to the Tech Stack section
  useEffect(() => {
    if (variant !== 'techstack') return;
    const el = containerRef.current;
    if (!el) return;

    const timers: number[] = [];
    let hasPlayed = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayed) {
            hasPlayed = true;
            const sequence = [4, 5, 6, 7, 0, 1];
            sequence.forEach((idx, step) => {
              const t = window.setTimeout(() => {
                setShowGesturePose(false);
                setFrameIndex(idx);
              }, step * 110);
              timers.push(t);
            });
            const finalTimer = window.setTimeout(() => {
              setShowGesturePose(true);
            }, sequence.length * 110 + 90);
            timers.push(finalTimer);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach((t) => clearTimeout(t));
    };
  }, [variant]);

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
    dragStateRef.current.dragging = false;
    if (variant === 'techstack' && hasDragged) {
      window.setTimeout(() => {
        if (!dragStateRef.current.dragging) {
          setShowGesturePose(true);
        }
      }, 600);
    }
  };

  const selectedExpressionObj = EXPRESSIONS.find((e) => e.id === activeExpression) || null;

  const renderExpressionDock = (isDarkBg: boolean) => (
    <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 z-20">
      {EXPRESSIONS.map((exp) => {
        const isActive = activeExpression === exp.id;
        return (
          <button
            key={exp.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveExpression((prev) => (prev === exp.id ? null : exp.id));
            }}
            title={`${exp.label} expression`}
            className={`group flex items-center gap-1 px-2 py-1 rounded-full border transition-all cursor-pointer text-[10px] font-bold ${
              isActive
                ? 'bg-cyan-400 text-slate-950 border-slate-900 shadow-[2px_2px_0px_0px_#0f172a] scale-105'
                : isDarkBg
                ? 'bg-sky-950/75 text-sky-100 border-sky-400/40 hover:bg-sky-900'
                : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-sky-50 hover:border-sky-400'
            }`}
          >
            <img
              src={exp.src}
              alt={exp.label}
              className="w-5 h-5 rounded-full object-cover object-top"
            />
            <span>{exp.label}</span>
          </button>
        );
      })}
    </div>
  );

  const renderExpressionBubble = () => (
    <AnimatePresence>
      {selectedExpressionObj && (
        <motion.div
          key={selectedExpressionObj.id}
          initial={{ opacity: 0, scale: 0.75, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.75, y: 8 }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          className="absolute top-1 right-1 sm:right-2 z-30 flex items-center gap-2 bg-white/95 border-2 border-slate-900 rounded-2xl px-2.5 py-1.5 shadow-[3px_3px_0px_0px_#0284c7] pointer-events-none"
        >
          <img
            src={selectedExpressionObj.src}
            alt={selectedExpressionObj.label}
            className="w-11 h-11 rounded-full object-cover object-top border border-slate-200 bg-sky-50"
          />
          <div className="text-left pr-1">
            <div className="text-[11px] font-black text-slate-900 leading-tight">
              {selectedExpressionObj.label}
            </div>
            <div className="text-[10px] font-semibold text-sky-700 leading-tight">
              {selectedExpressionObj.caption}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (variant === 'beanbag') {
    return (
      <div
        ref={containerRef}
        className={`relative w-full flex flex-col items-center justify-center select-none ${className}`}
      >
        {renderExpressionBubble()}
        <div className="relative w-full h-72 sm:h-80 md:h-96 flex items-center justify-center">
          <motion.img
            src="/assets/profile/girl_beanbag_3d.png"
            alt="Devaroopa sitting on beanbag with laptop"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-auto object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.28)] pointer-events-none"
          />
        </div>
        {renderExpressionDock(true)}
      </div>
    );
  }

  return (
    <div className={`relative w-full flex flex-col items-center justify-center select-none ${className}`}>
      {renderExpressionBubble()}

      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onMouseLeave={handleMouseLeave}
        title="Drag horizontally to rotate 3D character"
        className="relative w-full h-72 sm:h-80 md:h-96 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing"
      >
        {/* Subtle floor shadow */}
        <div className="absolute bottom-4 w-36 h-5 rounded-full bg-slate-900/15 blur-xs pointer-events-none" />

        <motion.img
          key={showGesturePose ? 'gesture' : `turn-${frameIndex}`}
          src={showGesturePose ? TECHSTACK_GESTURE_POSE : TURNAROUND_FRAMES[frameIndex]}
          alt="Devaroopa 3D character showing tech stack"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 h-[92%] w-auto object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.18)] pointer-events-none"
        />

        <span className="mt-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 pointer-events-none">
          ↔ Drag to rotate 360°
        </span>
      </div>

      {renderExpressionDock(false)}
    </div>
  );
};
