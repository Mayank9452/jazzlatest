import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, LoaderPinwheel, X } from "lucide-react";
import { PopupCorners } from "./ui/PopupCorners";

interface SpinUsedPopupProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

const SpinUsedPopup: React.FC<SpinUsedPopupProps> = ({
  isOpen,
  onClose,
  message,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="theme-popup-backdrop absolute inset-0"
          />

          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="theme-popup-card w-full max-w-sm rounded-[2.5rem] p-6 relative overflow-hidden z-10 flex flex-col items-center text-center"
          >
            <PopupCorners />
            <button
              type="button"
              onClick={onClose}
              className="theme-popup-close absolute top-4 right-4 z-20 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center">
              <LoaderPinwheel className="w-12 h-12 theme-accent-text animate-spin mb-3" />

              <h3 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                Daily Spin Used
              </h3>

              <p className="text-sm theme-muted-text font-semibold leading-relaxed">
                {message ||
                  "You have already used today's Spin & Win. Come back tomorrow to win more exciting rewards!"}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="theme-cta-btn mt-5 w-full py-3 rounded-2xl font-semibold text-base cursor-pointer active:scale-95 transition-all"
            >
              Got It
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SpinUsedPopup;
