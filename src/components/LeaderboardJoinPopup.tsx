import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trophy } from "lucide-react";
import { PopupCorners } from "./ui/PopupCorners";

interface LeaderboardJoinPopupProps {
    isOpen: boolean;
    onClose: () => void;
    onJoin?: () => void;
    disabled?: boolean;
}

export const LeaderboardJoinPopup: React.FC<LeaderboardJoinPopupProps> = ({
    isOpen,
    onClose,
    onJoin,
    disabled = false,
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Blurred Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="theme-popup-backdrop absolute inset-0"
                    />

                    {/* Popup Content Box */}
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 30 }}
                        transition={{ type: "spring", damping: 20, stiffness: 300 }}
                        className="theme-popup-card w-full max-w-sm rounded-[2.5rem] p-6 relative overflow-hidden z-10 flex flex-col items-center text-center"
                    >
                        <PopupCorners />
                        {/* Golden glowing circles in background */}
                        <div className="absolute -top-16 -left-16 w-32 h-32 bg-brand-yellow-100/15 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-brand-gold-100/15 rounded-full blur-3xl pointer-events-none" />

                        {/* Top Close Button */}
                        <button
                            onClick={onClose}
                            className="theme-popup-close absolute top-4 right-4 w-8 h-8 rounded-full active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="w-24 h-16 flex items-center justify-center mb-4 mt-2">
                            <img src="/assets/images/trophy_lock.png" className="w-full object-contain" alt="Trophy" />
                        </div>

                        {/* Message Title & Subtitle */}
                        <h3 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                            Leaderboard Locked
                        </h3>
                        <p className="text-sm theme-muted-text font-semibold leading-relaxed px-2">
                            To view the Leaderboard play the tournament
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col gap-2.5 w-full mt-6">
                            {onJoin && (
                                <button
                                    disabled={disabled}
                                    onClick={() => {
                                        if (disabled) return;
                                        onJoin();
                                        onClose();
                                    }}
                                    className={`theme-cta-btn text-base h-12 w-full font-semibold rounded-2xl transition-all ${disabled
                                        ? "opacity-50 cursor-not-allowed pointer-events-none"
                                        : "active:scale-95 cursor-pointer"
                                        }`}
                                >
                                    Play Tournament
                                </button>
                            )}
                            {/* <button
                                onClick={onClose}
                                className="w-full py-3 bg-white/5 hover:bg-white/10 text-white font-black uppercase text-xs rounded-xl border border-white/10 active:scale-95 transition-all cursor-pointer"
                            >
                                Close
                            </button> */}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default LeaderboardJoinPopup;
