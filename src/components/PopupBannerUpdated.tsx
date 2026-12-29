"use client";

import React, { useEffect, useState } from "react";
import { X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";
import { PopupCorners } from "./ui/PopupCorners";
import { useLanguage } from "./context/LanguageContext";

interface PopupBannerUpdatedProps {
  onClose?: () => void;
}

const PopupBannerUpdated: React.FC<PopupBannerUpdatedProps> = ({ onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="welcome-popup-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="theme-popup-backdrop fixed inset-0 z-[90000] flex items-center justify-center will-change-transform"
          style={{ marginTop: "0px" }}
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="theme-popup-card relative rounded-[2.5rem] max-w-sm w-[85%] p-6 flex flex-col items-center gap-4 overflow-hidden will-change-transform"
          >
            {/* Glowing Corner Accents */}
            <PopupCorners />

            {/* Luminous Ambient Glows */}
            <div className="absolute top-[-20%] right-[-20%] w-[80%] h-[80%] bg-brand-yellow-100/10 blur-[60px] rounded-full pointer-events-none animate-pulse" />
            <div className="absolute bottom-[-20%] left-[-20%] w-[80%] h-[80%] bg-brand-gold-100/10 blur-[80px] rounded-full pointer-events-none animate-pulse" />

            {/* Close Button */}
            <button
              onClick={handleClose}
              className="theme-popup-close absolute z-[50] top-4 right-4 w-10 h-10 rounded-full active:scale-90 flex items-center justify-center transition-all"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.3 }}
              className="w-full text-center relative z-10"
            >
              {/* Image Visual */}
              <div className="relative flex justify-center">
                <motion.div
                  animate={{
                    y: [-4, 4, -4],
                    rotate: [-1, 1, -1]
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="relative group"
                >
                  <div className="relative flex items-center justify-center">
                    <img
                      src="/assets/emojis/subcribe.webp"
                      className="relative z-10"
                      alt="Welcome Robot"
                      loading="lazy"
                      style={{ maxWidth: "150px" }}
                    />

                    {/* Floating Sparkle Particles */}
                    <motion.div
                      animate={{ scale: [0, 1.2, 0], opacity: [0, 1, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                      className="absolute top-2 right-2 z-20 pointer-events-none"
                    >
                      <Sparkles className="w-4 h-4 text-brand-yellow-100" />
                    </motion.div>
                    <motion.div
                      animate={{ scale: [0, 1, 0], opacity: [0, 0.8, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 1.2 }}
                      className="absolute bottom-2 left-2 z-20 pointer-events-none"
                    >
                      <Sparkles className="w-3 h-3 text-brand-gold-100" />
                    </motion.div>
                  </div>
                </motion.div>
              </div>

              {/* Title */}
              <h2 className="text-lg font-bold theme-accent-text break-words leading-tight mb-3">
                Welcome to <br />
                Gaming Premier League (GPL)
              </h2>

              {/* Description */}
              <p className="text-sm theme-muted-text font-semibold leading-relaxed mb-4">
                Start playing tournaments and win rewards everyday
              </p>

              {/* Action Button */}
              <div className="w-full">
                <Button
                  className="theme-cta-btn text-base h-12 w-full font-semibold rounded-2xl shadow-lg transition-all active:scale-95 cursor-pointer"
                  onClick={handleClose}
                >
                  LET'S PLAY
                </Button>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PopupBannerUpdated;
