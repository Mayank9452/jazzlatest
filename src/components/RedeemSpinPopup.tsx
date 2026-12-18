import React from "react";
import { motion } from "framer-motion";
import { LoaderPinwheel, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PopupCorners } from "./ui/PopupCorners";

interface RedeemSpinPopupProps {
    isOpen: boolean;
    onClose: () => void;
    userCoins: number | string;
    onRedeem: () => void;
}

export default function RedeemSpinPopup({
    isOpen,
    onClose,
    userCoins,
    onRedeem,
}: RedeemSpinPopupProps) {
    if (!isOpen) return null;

    const navigate = useNavigate();

    const handleClose = () => {

        navigate("/");
        onClose();
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="theme-popup-backdrop fixed inset-0 z-[1000] flex items-center justify-center p-4"
        >
            {/* Backdrop Click */}
            <div
                className="absolute inset-0 z-0"
                onClick={onClose}
            />

            {/* Modal Box */}
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", duration: 0.4 }}
                className="theme-popup-card relative w-full max-w-xs rounded-[2.5rem] p-6 text-center z-10 flex flex-col items-center gap-4 overflow-hidden"
            >
                {/* Glowing Corner Accents */}
                <PopupCorners />

                {/* Close Button */}
                <button
                    onClick={handleClose}
                    className="theme-popup-close absolute z-[50] top-4 right-4 w-10 h-10 rounded-full active:scale-90 flex items-center justify-center transition-all"
                >
                    <X className="h-5 w-5" />
                </button>

                {/* Yellow Glow Effect */}
                <div className="absolute -top-12 left-[50%] -translate-x-[50%] w-24 h-24 bg-brand-yellow-100/20 rounded-full blur-2xl pointer-events-none" />

                {/* Icon */}
                <LoaderPinwheel className="w-12 h-12 theme-accent-text animate-spin mb-1" />

                <div className="space-y-1">
                    <h3 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                        Spin Wheel Limit
                    </h3>
                    <p className="text-sm theme-muted-text font-semibold leading-relaxed px-1">
                        You already have used 1 spin today.
                    </p>
                    <p className="text-sm theme-muted-text font-semibold leading-relaxed px-1">
                        Do you want to spin again?
                    </p>
                </div>

                {/* Divider line */}
                <div className="w-full h-px bg-border" />

                {/* Actions */}
                <div className="w-full flex flex-col gap-2.5 mt-2">
                    <button
                        onClick={onRedeem}
                        className="theme-cta-btn w-full py-3 rounded-full font-black uppercase tracking-wider text-xs shadow-md active:scale-95 transition-all"
                    >
                        Get 1 Spin (50 coins)
                    </button>

                </div>

                {/* Coins Balance Display */}
                <div className="flex items-center gap-1.5 bg-white/[0.03] border border-white/[0.05] rounded-full px-3.5 py-1 text-[11px] text-slate-300 font-bold">
                    <span>Account Balance:</span>
                    <span className="text-[#FFCA20] font-black">{userCoins} Coins</span>
                </div>
                <button
                    onClick={handleClose}
                    className="w-full py-2.5 rounded-full bg-transparent hover:bg-white/5 text-slate-400 font-bold text-xs active:scale-95 transition-all"
                >
                    Maybe Later
                </button>
            </motion.div>
        </motion.div>
    );
}
