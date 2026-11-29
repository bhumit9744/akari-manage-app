'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, ArrowRight, X } from 'lucide-react';

interface IntroSplashScreenProps {
  onComplete: () => void;
}

export function IntroSplashScreen({ onComplete }: IntroSplashScreenProps) {
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFinish = () => {
    onComplete();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#050507]"
      >
        <div className="relative w-full max-w-[480px] h-full flex flex-col justify-between items-center bg-black overflow-hidden select-none">
          {/* Top Skip / Sound controls */}
          <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pt-[env(safe-area-inset-top,0px)]">
            <div className="flex items-center gap-2">
              <img
                src="/logo.png"
                alt="Akari Logo"
                className="w-5 h-5 rounded-md object-cover border border-[#B72B25]/40 shrink-0"
              />
              <span className="text-[10px] font-mono font-bold tracking-widest text-[#F5F5F5] uppercase">
                AKARI STUDIOS
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.muted = !videoRef.current.muted;
                    setIsMuted(videoRef.current.muted);
                  }
                }}
                className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-[#272727] flex items-center justify-center text-[#F5F5F5] active:scale-90 transition-all"
                aria-label="Toggle Sound"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#929292]" /> : <Volume2 className="w-3.5 h-3.5 text-[#B72B25]" />}
              </button>

              <button
                type="button"
                onClick={handleFinish}
                className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-[#272727] text-[11px] font-semibold text-[#F5F5F5] flex items-center justify-center active:scale-95 transition-all"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Central Video Container */}
          <div className="flex-1 w-full flex items-center justify-center relative cursor-pointer" onClick={handleFinish}>
            <video
              ref={videoRef}
              src="/Logo_intro_animation_for_studios_fc02cb3f_1080p_gwr_video_mvp.mp4"
              autoPlay
              playsInline
              muted={isMuted}
              onEnded={handleFinish}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Bottom Tap to Enter indicator */}
          <div className="absolute bottom-6 left-0 right-0 z-20 flex flex-col items-center justify-center pb-[env(safe-area-inset-bottom,0px)]">
            <button
              type="button"
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-full bg-[#B72B25] hover:bg-[#B72B25]/90 text-white text-xs font-mono font-bold tracking-wider flex items-center gap-2 shadow-xl shadow-[#B72B25]/30 active:scale-95 transition-all"
            >
              <span>CONTINUE TO AKARI OS</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </button>
            <p className="text-[10px] text-[#929292] mt-2 font-mono">Founder Edition • Private Platform</p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
