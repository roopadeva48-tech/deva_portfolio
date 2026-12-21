import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectItem } from '../../types';
import { sound } from '../../utils/audio';

type FloorId = 'G' | '1' | '2' | '3';
type ElevatorStage = 'entering' | 'panel' | 'riding' | 'floor_view';

interface ProjectsElevatorExperienceProps {
  isOpen: boolean;
  projects: ProjectItem[];
  onClose: () => void;
  onOpenContact: () => void;
}

const PANEL_PAUSE_TIME = 2.4;
const PRESS_START_TIME = 2.55;
const DOOR_OPEN_TIME = 7.65;
const FLOOR_ARRIVE_TIME = 8.85;

// Direct clickable hotspot coordinates over the elevator panel at 2.4s (16:9 frame)
const PANEL_HOTSPOTS: { floor: FloorId; label: string; top: string; left: string }[] = [
  { floor: '3', label: 'Floor 3 — Project 3', top: '38%', left: '79.2%' },
  { floor: '2', label: 'Floor 2 — Project 2', top: '46%', left: '79.2%' },
  { floor: '1', label: 'Floor 1 — Project 1', top: '54%', left: '79.2%' },
  { floor: 'G', label: 'Ground Floor (G)', top: '54%', left: '73.8%' },
];

export const ProjectsElevatorExperience: React.FC<ProjectsElevatorExperienceProps> = ({
  isOpen,
  projects,
  onClose,
  onOpenContact,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stage, setStage] = useState<ElevatorStage>('entering');
  const [currentFloor, setCurrentFloor] = useState<FloorId>('G');
  const [targetFloor, setTargetFloor] = useState<FloorId>('G');
  const [pressedButton, setPressedButton] = useState<FloorId | null>(null);
  const [isFadingToDoors, setIsFadingToDoors] = useState<boolean>(false);

  const pressTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const clearTransitionTimers = useCallback(() => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const stageRef = useRef<ElevatorStage>(stage);
  stageRef.current = stage;

  const targetFloorRef = useRef<FloorId>(targetFloor);
  targetFloorRef.current = targetFloor;

  // Reset and start intro sequence whenever the elevator opens
  useEffect(() => {
    if (!isOpen) {
      clearTransitionTimers();
      return;
    }
    clearTransitionTimers();
    setStage('entering');
    setCurrentFloor('G');
    setTargetFloor('G');
    setPressedButton(null);
    setIsFadingToDoors(false);

    const video = videoRef.current;
    if (!video) return;

    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise) {
      playPromise.catch(() => {
        // Fallback directly to interactive panel if autoplay is blocked
        video.currentTime = PANEL_PAUSE_TIME;
        setStage('panel');
      });
    }

    return () => clearTransitionTimers();
  }, [isOpen, clearTransitionTimers]);

  // Monitor video time to pause at the button panel or stop at the floor room
  useEffect(() => {
    if (!isOpen) return;
    const video = videoRef.current;
    if (!video) return;

    let rafId = 0;

    const checkFrame = () => {
      const t = video.currentTime;
      if (stageRef.current === 'entering' && t >= PANEL_PAUSE_TIME) {
        video.pause();
        video.currentTime = PANEL_PAUSE_TIME;
        setStage('panel');
      } else if (stageRef.current === 'riding' && t >= FLOOR_ARRIVE_TIME) {
        video.pause();
        video.currentTime = FLOOR_ARRIVE_TIME;
        setCurrentFloor(targetFloorRef.current);
        setPressedButton(null);
        setStage('floor_view');
        sound.playChime();
      }
      rafId = requestAnimationFrame(checkFrame);
    };

    rafId = requestAnimationFrame(checkFrame);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen]);

  const handleSelectFloor = useCallback(
    (floor: FloorId) => {
      const video = videoRef.current;
      clearTransitionTimers();
      sound.playClick();
      setPressedButton(floor);
      setIsFadingToDoors(false);

      if (floor === 'G') {
        setTargetFloor('G');
        setCurrentFloor('G');
        if (video) {
          video.pause();
          video.currentTime = PANEL_PAUSE_TIME;
        }
        setStage('panel');
        pressTimerRef.current = window.setTimeout(() => setPressedButton(null), 300);
        return;
      }

      setTargetFloor(floor);
      setStage('riding');

      if (floor === '1') {
        // Video natively animates pressing button 1 and ascending to Floor 1
        if (video) {
          video.currentTime = PRESS_START_TIME;
          video.play().catch(() => {
            setCurrentFloor(floor);
            setPressedButton(null);
            setStage('floor_view');
          });
        }
        return;
      }

      // For Floor 2 and Floor 3: show the clicked button (2 or 3) lit up on the panel,
      // then crossfade straight to the doors opening (skipping the Floor 1 press/display clip).
      if (video) {
        video.pause();
        video.currentTime = PANEL_PAUSE_TIME;
      }

      pressTimerRef.current = window.setTimeout(() => {
        setIsFadingToDoors(true);
        fadeTimerRef.current = window.setTimeout(() => {
          if (video) {
            video.currentTime = DOOR_OPEN_TIME;
            video.play().catch(() => {
              setCurrentFloor(floor);
              setPressedButton(null);
              setIsFadingToDoors(false);
              setStage('floor_view');
            });
          }
          setIsFadingToDoors(false);
        }, 280);
      }, 950);
    },
    [clearTransitionTimers]
  );

  const handleExit = useCallback(() => {
    clearTransitionTimers();
    sound.playClick();
    if (videoRef.current) {
      videoRef.current.pause();
    }
    onClose();
  }, [onClose, clearTransitionTimers]);

  if (!isOpen) return null;

  const floorIndex = targetFloor === '1' ? 0 : targetFloor === '2' ? 1 : targetFloor === '3' ? 2 : -1;
  const activeProject = floorIndex >= 0 ? projects[floorIndex] || projects[0] : null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        className="fixed inset-0 z-40 bg-slate-950 overflow-hidden select-none"
      >
        {/* Seamless Full-Bleed Interactive Elevator Scene (No video player UI) */}
        <video
          ref={videoRef}
          src="/assets/projects/elevator_scene.mp4"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          controlsList="nodownload noplaybackrate noremoteplayback"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Subtle atmospheric vignette */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/45" />

        {/* Smooth crossfade veil when jumping to doors opening for Floor 2 / 3 */}
        <div
          className={`absolute inset-0 z-10 pointer-events-none bg-slate-950 transition-opacity duration-300 ${
            isFadingToDoors ? 'opacity-90' : 'opacity-0'
          }`}
        />

        {/* Top Bar: Direct Exit + Live Floor Readout */}
        <div className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-4 sm:pt-6">
          <button
            onClick={handleExit}
            className="flex items-center gap-2 px-4 py-2 bg-white/90 hover:bg-white text-slate-900 rounded-xl text-xs font-bold shadow-lg backdrop-blur-md border border-white/60 transition-all hover:-translate-x-0.5 cursor-pointer"
          >
            <span>←</span>
            <span>{currentFloor === 'G' && stage === 'panel' ? 'Back to 3D Globe' : 'Exit Elevator'}</span>
            <span>🌍</span>
          </button>

          {/* Digital Elevator Floor Indicator */}
          <div className="flex items-center gap-3 px-4 py-2 bg-slate-950/85 backdrop-blur-md rounded-xl border border-emerald-400/40 shadow-lg">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
              {stage === 'riding' ? 'Ascending' : 'Floor'}
            </span>
            <span className="font-mono text-base font-black text-emerald-400 flex items-center gap-1.5">
              {stage === 'riding' && <span className="text-xs animate-bounce">▲</span>}
              <span>{stage === 'riding' ? targetFloor : currentFloor}</span>
            </span>
          </div>
        </div>

        {/* Direct Clickable Hotspots Over the Physical Elevator Buttons (Desktop 16:9 alignment) */}
        {(stage === 'panel' || (stage === 'riding' && pressedButton !== null && pressedButton !== '1' && !isFadingToDoors)) && (
          <div className="hidden md:block absolute inset-0 z-10 pointer-events-none">
            {PANEL_HOTSPOTS.map((spot) => {
              const isPressed = pressedButton === spot.floor;
              const showAnimatedHand =
                isPressed && stage === 'riding' && (spot.floor === '2' || spot.floor === '3');

              return (
                <div
                  key={spot.floor}
                  style={{ top: spot.top, left: spot.left }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <button
                    onClick={() => {
                      if (stage === 'panel') handleSelectFloor(spot.floor);
                    }}
                    title={spot.label}
                    className={`${stage === 'panel' ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'} w-12 h-12 rounded-full transition-all flex items-center justify-center ${isPressed
                      ? 'ring-4 ring-amber-400 bg-amber-400/45 scale-95 shadow-[0_0_28px_rgba(251,191,36,0.95)]'
                      : 'hover:ring-2 hover:ring-cyan-300/90 hover:bg-cyan-300/20 hover:scale-110'
                      }`}
                  >
                    <span className="sr-only">{spot.label}</span>
                  </button>

                  {/* Animated 3D-styled hand reaching in to press button 2 or 3 */}
                  {showAnimatedHand && (
                    <motion.div
                      initial={{ x: 115, y: 78, opacity: 0, scale: 1.06 }}
                      animate={{
                        x: [115, 0, -2, 0],
                        y: [78, 0, 2, 0],
                        opacity: [0, 1, 1, 1],
                        scale: [1.06, 1, 0.92, 0.96],
                      }}
                      transition={{
                        duration: 0.72,
                        times: [0, 0.5, 0.78, 1],
                        ease: 'easeOut',
                      }}
                      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-[14px] -translate-y-[14px] w-44 h-36 z-20 drop-shadow-[0_14px_20px_rgba(0,0,0,0.5)]"
                    >
                      <svg
                        viewBox="0 0 180 140"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-full h-full"
                      >
                        <defs>
                          <linearGradient id="handSkin" x1="14" y1="14" x2="145" y2="115" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#fbd3b6" />
                            <stop offset="55%" stopColor="#f0b48d" />
                            <stop offset="100%" stopColor="#d78d64" />
                          </linearGradient>
                          <linearGradient id="handShade" x1="65" y1="55" x2="140" y2="120" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#e39f77" />
                            <stop offset="100%" stopColor="#c47851" />
                          </linearGradient>
                          <linearGradient id="sleeveGold" x1="130" y1="75" x2="180" y2="135" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#f3ca4d" />
                            <stop offset="100%" stopColor="#c89a22" />
                          </linearGradient>
                        </defs>

                        {/* Yellow knit sleeve cuff matching the video character */}
                        <path
                          d="M126 74 L176 96 L166 138 L112 114 Z"
                          fill="url(#sleeveGold)"
                        />
                        <path
                          d="M126 74 C120 86, 114 100, 112 114"
                          stroke="#a77e16"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />

                        {/* Palm & wrist */}
                        <path
                          d="M52 44 C72 40, 102 48, 128 74 L114 112 C90 116, 66 106, 54 88 C46 76, 46 58, 52 44 Z"
                          fill="url(#handSkin)"
                        />

                        {/* Curled middle, ring & pinky fingers */}
                        <ellipse cx="76" cy="70" rx="14" ry="9" transform="rotate(18 76 70)" fill="url(#handShade)" />
                        <ellipse cx="73" cy="84" rx="13" ry="8.5" transform="rotate(18 73 84)" fill="url(#handShade)" />
                        <ellipse cx="74" cy="97" rx="11" ry="7.5" transform="rotate(18 74 97)" fill="url(#handShade)" />

                        {/* Thumb tucked underneath */}
                        <path
                          d="M66 96 C78 108, 94 114, 108 108 C114 105, 115 96, 106 91 C94 85, 78 86, 66 96 Z"
                          fill="url(#handSkin)"
                        />

                        {/* Extended index finger pointing directly to (14, 14) */}
                        <path
                          d="M10 14 C14 7, 25 8, 38 15 L82 40 C88 44, 88 53, 81 58 C75 62, 66 60, 58 55 L16 27 C9 23, 7 18, 10 14 Z"
                          fill="url(#handSkin)"
                        />
                        {/* Fingernail highlight */}
                        <ellipse
                          cx="17"
                          cy="16"
                          rx="5"
                          ry="3.2"
                          transform="rotate(28 17 16)"
                          fill="#fde8d7"
                          opacity="0.9"
                        />
                      </svg>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Interactive Elevator Control Panel (Always accessible on Ground Floor) */}
        {stage === 'panel' && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="absolute bottom-6 left-4 sm:left-8 z-20 w-[calc(100%-2rem)] sm:w-80 bg-slate-950/85 backdrop-blur-xl border border-white/15 rounded-2xl p-4 sm:p-5 text-white shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                  Skyline Tower · Ground Lobby
                </p>
                <h2 className="text-sm font-bold text-white mt-0.5">
                  Select a floor to explore projects
                </h2>
              </div>
              <span className="text-lg font-mono font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-2.5 py-1 rounded-lg">
                G
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {(['1', '2', '3'] as FloorId[]).map((fl, idx) => {
                const proj = projects[idx];
                return (
                  <button
                    key={fl}
                    onClick={() => handleSelectFloor(fl)}
                    className="group flex items-center gap-3 w-full p-2.5 rounded-xl bg-white/5 hover:bg-cyan-400/20 border border-white/10 hover:border-cyan-300/60 transition-all text-left cursor-pointer"
                  >
                    <span className="w-8 h-8 shrink-0 rounded-full bg-slate-800 group-hover:bg-cyan-400 group-hover:text-slate-950 border border-white/20 flex items-center justify-center font-mono text-xs font-black transition-colors">
                      {fl}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white truncate">
                        {proj ? proj.title : `Project ${fl}`}
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">
                        {proj ? proj.category : 'Interactive Showcase'}
                      </div>
                    </div>
                    <span className="text-xs text-cyan-300 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                      →
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-1 flex items-center justify-between gap-2 border-t border-white/10">
              <button
                onClick={() => handleSelectFloor('G')}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold cursor-pointer"
              >
                G · Lobby
              </button>
              <button
                onClick={handleExit}
                className="flex-1 py-1.5 px-3 rounded-lg bg-white hover:bg-cyan-100 text-slate-950 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                ← Back to 3D Globe
              </button>
            </div>
          </motion.div>
        )}

        {/* Riding Status Pill */}
        {stage === 'riding' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 bg-slate-950/85 backdrop-blur-md border border-cyan-400/40 rounded-full text-white text-xs font-semibold flex items-center gap-2.5 shadow-xl"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Heading to Floor {targetFloor}…</span>
          </motion.div>
        )}

        {/* Project Floor View (Inside Futuristic Showcase Room) */}
        {stage === 'floor_view' && activeProject && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 bottom-0 top-20 z-20 flex flex-col justify-end sm:justify-center items-center p-4 sm:p-8 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-4xl bg-white/88 backdrop-blur-xl border border-white/80 rounded-3xl shadow-2xl p-5 sm:p-8 text-slate-900 max-h-[82vh] overflow-y-auto space-y-5">
              {/* Project Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-slate-900 text-cyan-300 font-mono text-xs font-bold">
                    FLOOR 0{targetFloor}
                  </span>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-800">
                    {activeProject.category}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-xs font-mono text-slate-500">{activeProject.year}</span>
                </div>

                {activeProject.metrics && (
                  <span className="text-xs font-mono font-semibold text-emerald-800 bg-emerald-100/90 px-3 py-1 rounded-full">
                    {activeProject.metrics}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
                  {activeProject.title}
                </h1>
                <p className="text-sm sm:text-base font-semibold text-teal-900">
                  {activeProject.tagline}
                </p>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed pt-1">
                  {activeProject.description}
                </p>
              </div>

              {/* Technologies */}
              <div className="flex flex-wrap gap-2">
                {activeProject.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-lg bg-slate-900/5 border border-slate-900/10 font-mono text-xs font-semibold text-slate-800"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Key Features */}
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                {activeProject.features.map((feat, idx) => (
                  <li key={idx}>{feat}</li>
                ))}
              </ul>

              {/* Footer: Links + Elevator Floor Switcher (G, 1, 2, 3) + Direct Exit */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  {activeProject.links.github && (
                    <a
                      href={activeProject.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      View Repository ↗
                    </a>
                  )}
                  <button
                    onClick={() => {
                      sound.playClick();
                      onClose();
                      onOpenContact();
                    }}
                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Discuss Project
                  </button>
                </div>

                {/* Interactive Elevator Floor Buttons */}
                <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-2xl">
                  <button
                    onClick={() => handleSelectFloor('G')}
                    title="Return to Ground Floor (G)"
                    className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs font-black transition-all cursor-pointer"
                  >
                    G · Lobby
                  </button>
                  {(['1', '2', '3'] as FloorId[]).map((fl) => {
                    const isActive = currentFloor === fl;
                    return (
                      <button
                        key={fl}
                        onClick={() => {
                          if (!isActive) handleSelectFloor(fl);
                        }}
                        className={`w-8 h-8 rounded-xl font-mono text-xs font-black transition-all cursor-pointer ${isActive
                          ? 'bg-cyan-400 text-slate-950 shadow-sm'
                          : 'bg-white/10 hover:bg-white/25 text-white'
                          }`}
                      >
                        {fl}
                      </button>
                    );
                  })}
                  <button
                    onClick={handleExit}
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-all cursor-pointer ml-1"
                  >
                    Exit 🌍
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
