/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Stars, 
  Sparkles, 
  Cake, 
  Gift, 
  ChevronRight, 
  RefreshCw,
  PartyPopper,
  Volume2,
  VolumeX,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for Tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NAME = "Dania Eileen Ayala Hernández";
const TURQUOISE = "#40E0D0";
const RED_ROSE = "#E11D48";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Custom Tulip SVG Component
const TulipIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22v-7" />
    <path d="M12 15c-3 0-5-2-5-5 0-4 3-7 5-7s5 3 5 7c0 3-2 5-5 5z" />
    <path d="M7 10c0-2 1-4 3-5" />
    <path d="M17 10c0-2-1-4-3-5" />
  </svg>
);

// Custom Rose SVG Component
const RoseIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22v-8" />
    <path d="M12 14c-4 0-7-3-7-7 0-2 1-4 3-5 2 1 4 1 4 1s2 0 4-1c2 1 3 3 3 5 0 4-3 7-7 7z" />
    <path d="M12 14c1-2 3-3 5-3" />
    <path d="M12 14c-1-2-3-3-5-3" />
    <circle cx="12" cy="7" r="2" />
  </svg>
);

const CELEBRATION_STEPS = [
  { label: "Amor", icon: Heart, poem: "Como una rosa en abril,\ntu risa es un jardín,\nun amor puro y gentil,\nque nunca tiene fin." },
  { label: "Sueños", icon: Stars, poem: "Vuela alto, Dania mía,\nentre nubes de turquesa,\nque cada nuevo día\nsea una bella sorpresa." },
  { label: "Magia", icon: Sparkles, poem: "Con polvillo de estrellas\ny pétalos de tulipán,\ntus huellas son las más bellas\npor donde quiera que van." },
  { icon: Cake, label: "Alegría", poem: "Hoy el cielo se ilumina\ncon tu luz tan especial,\n¡Feliz cumple, Dania Eileen,\nniña mágica y genial!" }
];

const PRE_WRITTEN_POEMS = [
  "En tu día especial,\nflores de turquesa,\nun amor sin igual,\ny mucha belleza.",
  "Rosas rojas para ti,\ntulipanes al viento,\nque seas muy feliz,\nen cada momento.",
  "Dania, luz y alegría,\nniña de gran corazón,\nque este bello día\nsea pura bendición.",
  "Bajo un cielo turquesa,\ntu risa es la canción,\nllena de nobleza\ny de mucha ilusión.",
  "Pétalos de amor,\nsueños por cumplir,\neres la mejor,\nque se puede pedir."
];

export default function App() {
  const [step, setStep] = useState<'intro' | 'card' | 'wishes' | 'celebration'>('intro');
  const [isCardOpen, setIsCardOpen] = useState(false);
  const [generatedWish, setGeneratedWish] = useState<string>("");
  const [isLoadingWish, setIsLoadingWish] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [celebrationIndex, setCelebrationIndex] = useState(0);
  const [showExplosionContent, setShowExplosionContent] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const triggerHaptic = useCallback((type: 'light' | 'medium' | 'heavy' = 'medium') => {
    if (typeof window !== 'undefined' && navigator.vibrate) {
      const patterns = {
        light: [10],
        medium: [20],
        heavy: [50]
      };
      navigator.vibrate(patterns[type]);
    }
  }, []);

  const triggerConfetti = useCallback((origin?: { x: number, y: number }) => {
    const defaults = { startVelocity: 45, spread: 360, ticks: 100, zIndex: 100, scalar: 1.2 };
    const colors = [TURQUOISE, RED_ROSE, '#FFFFFF', '#FFD700'];

    if (origin) {
      confetti({ ...defaults, particleCount: 150, origin, colors });
    } else {
      confetti({ ...defaults, particleCount: 80, origin: { x: 0.2, y: 0.6 }, colors });
      confetti({ ...defaults, particleCount: 80, origin: { x: 0.8, y: 0.6 }, colors });
    }
  }, []);

  const generateWish = async () => {
    setIsLoadingWish(true);
    
    // Pick a random pre-written poem for instant feedback
    const randomPreWritten = PRE_WRITTEN_POEMS[Math.floor(Math.random() * PRE_WRITTEN_POEMS.length)];
    setGeneratedWish(randomPreWritten);
    
    // If API key is available, try to get a fresh one, otherwise stay with the pre-written
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Escribe un poema de cumpleaños MUY CORTO (4 versos) para ${NAME}. Ella ama el turquesa, tulipanes y rosas rojas. Tono mágico.`,
          config: {
            systemInstruction: "Eres un poeta instantáneo.",
          }
        });
        if (response.text) {
          setGeneratedWish(response.text);
        }
      } catch (error) {
        console.error("AI generation failed, using pre-written poem.");
      }
    }
    
    setIsLoadingWish(false);
  };

  const triggerFireworks = useCallback(() => {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }, colors: [TURQUOISE, RED_ROSE] });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }, colors: [TURQUOISE, RED_ROSE] });
    }, 250);
  }, []);

  const handleExplosion = () => {
    triggerHaptic('heavy');
    triggerConfetti({ x: 0.5, y: 0.5 });
    triggerFireworks();
    setShowExplosionContent(true);
  };

  const nextExplosion = () => {
    triggerHaptic('medium');
    triggerConfetti({ x: Math.random(), y: Math.random() });
    if (celebrationIndex < CELEBRATION_STEPS.length - 1) {
      setShowExplosionContent(false);
      setTimeout(() => {
        setCelebrationIndex(prev => prev + 1);
      }, 300);
    } else {
      setStep('intro');
      setCelebrationIndex(0);
      setShowExplosionContent(false);
      setIsCardOpen(false);
    }
  };

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfcfb] text-[#2d3436] font-serif overflow-x-hidden selection:bg-[#40E0D0]/30">
      <audio ref={audioRef} src="https://cdn.pixabay.com/audio/2022/03/15/audio_783a4a751f.mp3" loop />

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#e0f7fa_0%,transparent_70%)] opacity-60" />
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute opacity-15"
            initial={{ x: Math.random() * 100 + "%", y: "110%", rotate: Math.random() * 360 }}
            animate={{ y: "-10%", rotate: [null, Math.random() * 360 + 180] }}
            transition={{ duration: Math.random() * 10 + 15, repeat: Infinity, ease: "linear", delay: Math.random() * 5 }}
          >
            {i % 2 === 0 ? <TulipIcon className="w-10 h-10 text-[#40E0D0]" /> : <RoseIcon className="w-10 h-10 text-[#E11D48]" />}
          </motion.div>
        ))}
      </div>

      <button onClick={toggleMusic} className="fixed top-4 right-4 z-50 p-2.5 bg-white/90 backdrop-blur-md rounded-full border-2 border-[#40E0D0] text-[#40E0D0] shadow-lg active:scale-90 transition-transform">
        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 animate-pulse" />}
      </button>

      <main className="relative z-10 max-w-lg mx-auto px-6 py-4 md:py-8 min-h-screen flex flex-col justify-center items-center">
        <AnimatePresence mode="wait">
          {step === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="text-center space-y-6 md:space-y-8 w-full">
              <div className="relative inline-block">
                <motion.div animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] }} transition={{ duration: 5, repeat: Infinity }} className="p-6 md:p-8 rounded-[30px] md:rounded-[40px] bg-[#e0f7fa] border-4 border-[#40E0D0] shadow-[10px_10px_0px_#40E0D0] hand-drawn-border">
                  <TulipIcon className="w-16 h-16 md:w-20 md:h-20 text-[#40E0D0]" />
                </motion.div>
                <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }} className="absolute -top-3 -right-3">
                  <Heart className="w-8 h-8 md:w-10 md:h-10 text-[#E11D48] fill-[#E11D48]" />
                </motion.div>
              </div>
              
              <div className="space-y-2 md:space-y-3">
                <h2 className="text-[10px] md:text-xs uppercase tracking-[0.5em] text-[#40E0D0] font-sans font-black">Con mucho Cariño para</h2>
                <h1 className="text-4xl md:text-6xl font-black tracking-tight text-[#2d3436] leading-[1.1]">
                  {NAME.split(' ').map((word, i) => (
                    <motion.span key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="inline-block mr-2 md:mr-3">{word}</motion.span>
                  ))}
                </h1>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => { triggerHaptic('light'); setStep('card'); if (isMuted) toggleMusic(); }}
                className="group relative px-10 py-5 md:px-12 md:py-6 bg-[#40E0D0] text-white rounded-2xl md:rounded-3xl font-sans font-black text-lg md:text-xl shadow-[0_8px_0px_#008b8b] active:shadow-none active:translate-y-2 transition-all hand-drawn-border"
              >
                <span className="flex items-center gap-2 md:gap-3">Comenzar la magia <ChevronRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 transition-transform" /></span>
              </motion.button>
            </motion.div>
          )}

          {step === 'card' && (
            <motion.div key="card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="w-full max-w-[300px] md:max-w-[320px]">
              <div className="text-center mb-6 md:mb-10 space-y-1">
                <h2 className="text-2xl md:text-3xl font-black text-[#40E0D0]">Tu carta mágica</h2>
                <p className="text-xs md:text-sm text-[#2d3436]/60 font-medium italic">Toca el sobre para abrirlo</p>
              </div>

              <div className="relative cursor-pointer perspective-1000 group" onClick={() => { if (!isCardOpen) triggerHaptic('medium'); setIsCardOpen(!isCardOpen); }}>
                <div className="relative w-full aspect-[4/3] bg-[#e0f7fa] rounded-2xl md:rounded-3xl border-4 border-[#40E0D0] shadow-2xl overflow-hidden hand-drawn-border">
                  <motion.div
                    animate={{ y: isCardOpen ? "-45%" : "0%" }}
                    transition={{ type: "spring", damping: 18, stiffness: 120 }}
                    className="absolute inset-x-3 top-3 bottom-3 md:inset-x-4 md:top-4 md:bottom-4 bg-white text-[#2d3436] p-4 md:p-6 rounded-xl md:rounded-2xl shadow-inner z-10 flex flex-col items-center justify-center text-center space-y-3 md:space-y-4 border-2 border-dashed border-[#40E0D0]/30"
                  >
                    <div className="flex gap-2 md:gap-3">
                      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}><RoseIcon className="w-6 h-6 md:w-8 md:h-8 text-[#E11D48]" /></motion.div>
                      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}><TulipIcon className="w-6 h-6 md:w-8 md:h-8 text-[#40E0D0]" /></motion.div>
                    </div>
                    <h3 className="text-xl md:text-2xl font-black font-sans text-[#40E0D0]">¡Dania Eileen!</h3>
                    <p className="text-xs md:text-sm leading-relaxed font-semibold">Eres luz y alegría.<br/>¡Feliz cumpleaños!</p>
                    <p className="text-[9px] md:text-[10px] font-sans font-black uppercase tracking-widest text-[#E11D48]">Con mucho Cariño</p>
                  </motion.div>

                  <motion.div
                    initial={false}
                    animate={{ rotateX: isCardOpen ? -160 : 0 }}
                    transition={{ type: "spring", damping: 12, stiffness: 90 }}
                    className="absolute top-0 inset-x-0 h-1/2 bg-[#b2ebf2] border-b-4 border-[#40E0D0] origin-top z-20 flex items-center justify-center rounded-t-xl md:rounded-t-2xl"
                  >
                    <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-white border-4 border-[#40E0D0] flex items-center justify-center shadow-lg">
                      <motion.div animate={isCardOpen ? { scale: 1 } : { scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}><Heart className="w-8 h-8 md:w-10 md:h-10 text-[#E11D48] fill-[#E11D48]" /></motion.div>
                    </div>
                  </motion.div>
                </div>
              </div>

              <AnimatePresence>
                {isCardOpen && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 md:mt-12 flex justify-center">
                    <button onClick={() => { triggerHaptic('light'); setStep('wishes'); generateWish(); }} className="flex items-center gap-2 md:gap-3 px-8 py-4 md:px-10 md:py-5 bg-[#E11D48] text-white rounded-2xl md:rounded-3xl font-black shadow-[0_6px_0px_#9f1239] active:shadow-none active:translate-y-1 transition-all hand-drawn-border">
                      Pedir un deseo <Sparkles className="w-5 h-5 md:w-6 md:h-6" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {step === 'wishes' && (
            <motion.div key="wishes" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="w-full space-y-6 md:space-y-8">
              <div className="text-center space-y-2 md:space-y-3">
                <div className="flex justify-center gap-4 md:gap-6 mb-1 md:mb-2">
                  <TulipIcon className="w-8 h-8 md:w-10 md:h-10 text-[#40E0D0] animate-bounce" />
                  <RoseIcon className="w-8 h-8 md:w-10 md:h-10 text-[#E11D48] animate-bounce delay-150" />
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-[#40E0D0]">Tus Deseos</h2>
                <p className="text-xs md:text-sm text-[#2d3436]/60 font-medium italic">Un mensaje especial para ti</p>
              </div>

              <div className="relative p-6 md:p-8 bg-white rounded-[30px] md:rounded-[40px] border-4 border-[#40E0D0] shadow-[10px_10px_0px_#e0f7fa] md:shadow-[15px_15px_0px_#e0f7fa] min-h-[180px] md:min-h-[220px] flex items-center justify-center hand-drawn-border">
                {isLoadingWish ? (
                  <div className="flex flex-col items-center gap-3 md:gap-4">
                    <RefreshCw className="w-10 h-10 md:w-12 md:h-12 text-[#40E0D0] animate-spin" />
                    <p className="text-xs md:text-sm font-black text-[#40E0D0]">Invocando magia...</p>
                  </div>
                ) : (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prose prose-slate max-w-none text-center">
                    <div className="markdown-body leading-relaxed text-[#2d3436] font-bold italic text-lg md:text-xl">
                      <ReactMarkdown>{generatedWish}</ReactMarkdown>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="flex flex-col gap-3 md:gap-4">
                <button onClick={() => { triggerHaptic('light'); generateWish(); }} disabled={isLoadingWish} className="flex items-center justify-center gap-2 px-6 py-3 md:py-4 bg-[#e0f7fa] text-[#40E0D0] rounded-xl md:rounded-2xl font-black border-2 border-[#40E0D0] active:scale-95 transition-all disabled:opacity-50">
                  <RefreshCw className={cn("w-4 h-4 md:w-5 md:h-5", isLoadingWish && "animate-spin")} /> Otro deseo
                </button>
                <button onClick={() => { triggerHaptic('medium'); setStep('celebration'); triggerConfetti(); }} className="flex items-center justify-center gap-2 md:gap-3 px-8 py-5 md:px-10 md:py-6 bg-[#40E0D0] text-white rounded-2xl md:rounded-3xl font-black text-xl md:text-2xl shadow-[0_8px_0px_#008b8b] active:shadow-none active:translate-y-2 transition-all hand-drawn-border">
                  ¡A celebrar! <PartyPopper className="w-6 h-6 md:w-8 md:h-8" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 'celebration' && (
            <motion.div key="celebration" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-8 md:space-y-10 w-full relative">
              {!showExplosionContent ? (
                <div className="space-y-8 md:space-y-12">
                  <div className="relative">
                    <motion.div 
                      animate={{ 
                        scale: [1, 1.1, 1],
                        rotate: [0, 5, -5, 0],
                        y: [0, -10, 0]
                      }} 
                      transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                      className="relative z-10"
                    >
                      <Cake className="w-24 h-24 md:w-32 md:h-32 text-[#E11D48] mx-auto drop-shadow-2xl" />
                    </motion.div>
                    
                    {/* Animated "Dancing" Flowers */}
                    <motion.div 
                      animate={{ x: [-20, 20, -20], rotate: [0, 15, -15, 0] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                      className="absolute -left-4 top-1/2 -translate-y-1/2 opacity-60"
                    >
                      <TulipIcon className="w-12 h-12 text-[#40E0D0]" />
                    </motion.div>
                    <motion.div 
                      animate={{ x: [20, -20, 20], rotate: [0, -15, 15, 0] }}
                      transition={{ repeat: Infinity, duration: 3.5 }}
                      className="absolute -right-4 top-1/2 -translate-y-1/2 opacity-60"
                    >
                      <RoseIcon className="w-12 h-12 text-[#E11D48]" />
                    </motion.div>
                  </div>

                  <div className="space-y-4 md:space-y-6">
                    <h1 className="text-4xl md:text-6xl font-black leading-tight">¡EXPLOSIÓN DE<br/><span className="text-[#40E0D0]">ALEGRÍA!</span></h1>
                    <p className="text-lg md:text-xl font-medium text-[#2d3436]/70">Toca el botón para liberar la magia...</p>
                  </div>
                  <button onClick={handleExplosion} className="group relative px-10 py-6 md:px-12 md:py-8 bg-[#E11D48] text-white rounded-full font-black text-2xl md:text-3xl shadow-[0_10px_0px_#9f1239] active:shadow-none active:translate-y-2 transition-all">
                    <span className="flex items-center gap-3 md:gap-4">¡EXPLOTAR! <Zap className="w-8 h-8 md:w-10 md:h-10 fill-white" /></span>
                  </button>
                </div>
              ) : (
                <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6 md:space-y-8 relative">
                  {/* Background "Fireworks" Particles */}
                  <div className="absolute inset-0 -z-10 pointer-events-none">
                    {[...Array(6)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: [0, 1.5, 0], opacity: [0, 0.5, 0], x: (i % 2 === 0 ? -100 : 100) * Math.random(), y: (i < 3 ? -100 : 100) * Math.random() }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                        className="absolute left-1/2 top-1/2"
                      >
                        <Stars className="w-8 h-8 text-[#40E0D0]/40" />
                      </motion.div>
                    ))}
                  </div>

                  <div className="relative p-6 md:p-10 bg-white rounded-[40px] md:rounded-[50px] border-4 border-[#40E0D0] shadow-[15px_15px_0px_#e0f7fa] md:shadow-[20px_20px_0px_#e0f7fa] hand-drawn-border">
                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} key={celebrationIndex} className="space-y-4 md:space-y-6">
                      <div className="flex justify-center relative">
                        <motion.div
                          animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                        >
                          {React.createElement(CELEBRATION_STEPS[celebrationIndex].icon, { className: "w-16 h-16 md:w-20 md:h-20 text-[#40E0D0]" })}
                        </motion.div>
                        {/* Little "Dancing" Mini Icons */}
                        <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} className="absolute -top-4 -left-4">
                          <Sparkles className="w-6 h-6 text-[#FFD700]" />
                        </motion.div>
                        <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.7 }} className="absolute -top-4 -right-4">
                          <Stars className="w-6 h-6 text-[#40E0D0]" />
                        </motion.div>
                      </div>
                      <h2 className="text-3xl md:text-4xl font-black text-[#E11D48] uppercase tracking-widest">{CELEBRATION_STEPS[celebrationIndex].label}</h2>
                      <p className="text-xl md:text-2xl font-bold italic leading-relaxed whitespace-pre-line text-[#2d3436]">"{CELEBRATION_STEPS[celebrationIndex].poem}"</p>
                    </motion.div>
                  </div>
                  <button onClick={nextExplosion} className="px-10 py-5 md:px-12 md:py-6 bg-[#40E0D0] text-white rounded-2xl md:rounded-3xl font-black text-lg md:text-xl shadow-[0_6px_0px_#008b8b] active:shadow-none active:translate-y-2 transition-all hand-drawn-border">
                    {celebrationIndex < CELEBRATION_STEPS.length - 1 ? "¡Siguiente Explosión! ✨" : "Terminar con Cariño ❤️"}
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-4 left-0 right-0 z-10 flex justify-center pointer-events-none px-6">
        <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/90 backdrop-blur-md border-2 border-[#40E0D0]/30 text-[9px] font-black uppercase tracking-[0.3em] text-[#2d3436]/60 shadow-md">
          <TulipIcon className="w-3.5 h-3.5 text-[#40E0D0]" />
          <span>Con Cariño</span>
          <RoseIcon className="w-3.5 h-3.5 text-[#E11D48]" />
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&family=Inter:wght@100..900&display=swap');
        body { font-family: 'Cormorant Garamond', serif; background-color: #fdfcfb; }
        .font-sans { font-family: 'Inter', sans-serif; }
        .perspective-1000 { perspective: 1000px; }
        .markdown-body strong { color: #40E0D0; font-weight: 900; }
        button { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
        .hand-drawn-border { border-radius: 255px 15px 225px 15px/15px 225px 15px 255px; }
      `}} />
    </div>
  );
}
