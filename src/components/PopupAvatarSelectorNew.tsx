"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Lock, Sparkles, Loader2, Trophy, Coins } from "lucide-react";
import { Button } from "./ui/button";
import { PopupCorners } from "./ui/PopupCorners";
import { useLanguage } from "./context/LanguageContext";

export interface UserAvatarItem {
    id: string | number;
    name?: string | null;
    img: string;
    coins: string | number;
    type?: string | number;
}

export interface AvatarSaveResult {
    success: boolean;
    description?: string;
    message?: string;
}

interface PopupAvatarSelectorProps {
    isShow: boolean;
    onClose: () => void;
    selectedAvatar: string;
    currentAvatar?: string;
    onSelect: (avatar: string) => void;
    onSave: (
        avatar: string,
        cost: number,
        imageId?: string | number
    ) => Promise<AvatarSaveResult | void> | AvatarSaveResult | void;
    userCoins?: number;
    userImages?: UserAvatarItem[];
}

const AVAILABLE_AVATAR_COUNT = 34;
const AVAILABLE_AVATAR_FILES = new Set(
    Array.from({ length: AVAILABLE_AVATAR_COUNT }, (_, i) => `${i + 1}.png`)
);

const DEFAULT_AVATARS: UserAvatarItem[] = Array.from(
    { length: AVAILABLE_AVATAR_COUNT },
    (_, i) => ({
        id: String(i + 1),
        name: null,
        img: `${i + 1}.png`,
        coins: 0,
        type: "1",
    })
);

const PopupAvatarSelectorNew: React.FC<PopupAvatarSelectorProps> = ({
    isShow,
    onClose,
    selectedAvatar,
    currentAvatar = "1.png",
    onSelect,
    onSave,
    userCoins = 0,
    userImages,
}) => {
    const { t } = useLanguage();
    const [showRedeemConfirm, setShowRedeemConfirm] = useState(false);
    const [showCongrats, setShowCongrats] = useState(false);
    const [congratsDescription, setCongratsDescription] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const avatars = useMemo<UserAvatarItem[]>(() => {
        if (Array.isArray(userImages) && userImages.length > 0) {
            const filtered = userImages
                .filter((item) => AVAILABLE_AVATAR_FILES.has(String(item.img)))
                .slice(0, AVAILABLE_AVATAR_COUNT);
            if (filtered.length > 0) {
                return filtered;
            }
        }
        return DEFAULT_AVATARS;
    }, [userImages]);

    const selectedItem = useMemo(
        () => avatars.find((item) => item.img === selectedAvatar),
        [avatars, selectedAvatar]
    );

    const selectedCost = Number(selectedItem?.coins ?? 0) || 0;
    const isCurrentSelected = selectedAvatar === currentAvatar;
    const effectiveCost = isCurrentSelected ? 0 : selectedCost;
    const isInsufficientCoins = !isCurrentSelected && selectedCost > userCoins;

    useEffect(() => {
        if (!isShow) {
            setShowRedeemConfirm(false);
            setShowCongrats(false);
            setCongratsDescription("");
            setIsSubmitting(false);
            setErrorMessage(null);
        }
    }, [isShow]);

    const handleCloseAll = () => {
        if (isSubmitting) return;
        setShowRedeemConfirm(false);
        setShowCongrats(false);
        setCongratsDescription("");
        setErrorMessage(null);
        onClose();
    };

    const performSave = async (costToDeduct: number) => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        setErrorMessage(null);
        try {
            const imageId = selectedItem?.id ?? selectedAvatar.split(".")[0];
            const result = await onSave(selectedAvatar, costToDeduct, imageId);
            if (result && result.success === false) {
                setShowRedeemConfirm(false);
                setErrorMessage(
                    result.message || "Failed to update profile image. Please try again."
                );
                return;
            }
            setShowRedeemConfirm(false);
            setCongratsDescription(
                result?.description || "Your profile avatar has been updated."
            );
            setShowCongrats(true);
        } catch (err: any) {
            setShowRedeemConfirm(false);
            setErrorMessage(
                err?.message || "Failed to update profile image. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSaveClick = () => {
        if (isInsufficientCoins || isSubmitting) return;
        if (effectiveCost > 0) {
            setErrorMessage(null);
            setShowRedeemConfirm(true);
        } else {
            void performSave(0);
        }
    };

    return (
        <>
            <AnimatePresence>
                {isShow && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="theme-popup-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4 will-change-transform"
                        onClick={() => {
                            if (!showRedeemConfirm && !showCongrats) {
                                handleCloseAll();
                            }
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            onClick={(e) => e.stopPropagation()}
                            className="theme-popup-card relative rounded-[2.5rem] p-4 flex flex-col items-center gap-4 overflow-hidden w-full max-w-sm will-change-transform"
                        >
                            {/* Glowing Corner Accents */}
                            <PopupCorners />

                            {/* Close Button */}
                            <button
                                onClick={handleCloseAll}
                                disabled={isSubmitting}
                                className="theme-popup-close absolute z-[50] top-4 right-4 w-10 h-10 rounded-full active:scale-90 flex items-center justify-center transition-all disabled:opacity-50"
                            >
                                <X className="h-5 w-5" />
                            </button>

                            <div className="relative z-10 w-full pt-4">
                                {/* Header */}
                                <div className="text-center mb-6 px-10">
                                    <h2 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                                        {t.chooseYourAvatar || "Choose Your Avatar"}
                                    </h2>
                                </div>

                                {/* Avatar Grid - 3 Columns */}
                                <div className="grid grid-cols-3 gap-x-3 gap-y-4 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar bg-muted/40 dark:bg-white/5 p-3 rounded-2xl">
                                    {avatars.map((avatarItem) => {
                                        const avatar = avatarItem.img;
                                        const cost = Number(avatarItem.coins || 0) || 0;
                                        const isAffordable = userCoins >= cost || avatar === currentAvatar;
                                        const isSelected = selectedAvatar === avatar;

                                        return (
                                            <div key={String(avatarItem.id)} className="flex flex-col items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setErrorMessage(null);
                                                        onSelect(avatar);
                                                    }}
                                                    className={`relative aspect-square w-full rounded-[2rem] border transition-all duration-200 active:scale-95 flex items-center justify-center ${isSelected
                                                        ? "ring-2 ring-brand-yellow-100 ring-offset-2 ring-offset-background border-transparent scale-105"
                                                        : isAffordable
                                                            ? "ring-0 border-border hover:border-brand-yellow-100/50 hover:bg-muted/60"
                                                            : "ring-0 border-border/50 bg-muted/30 hover:border-border"
                                                        }`}
                                                >
                                                    <img
                                                        src={`/assets/users/${avatar}`}
                                                        alt={avatar}
                                                        className="w-full h-full object-cover transition-all duration-200"
                                                        loading="lazy"
                                                    />
                                                    {isSelected && (
                                                        <div className="absolute inset-0 bg-brand-yellow-100/20 flex items-center justify-center rounded-[2rem] overflow-hidden">
                                                            <div className="w-6 h-6 bg-brand-yellow-100 rounded-full flex items-center justify-center shadow-lg">
                                                                <Check className="w-3 h-3 text-brand-black-100" strokeWidth={4} />
                                                            </div>
                                                        </div>
                                                    )}
                                                    {!isAffordable && (
                                                        <div className="absolute bottom-1.5 right-1.5 w-6 h-6 bg-black/60 border border-brand-yellow-100/30 rounded-full flex items-center justify-center shadow-lg">
                                                            <Lock className="w-3 h-3 text-brand-yellow-100" />
                                                        </div>
                                                    )}
                                                </button>

                                                {/* Cost layout below image */}
                                                <div className="flex items-center gap-1 bg-muted/80 dark:bg-white/10 px-2 py-0.5 rounded-full border border-border">
                                                    <span className={`text-sm font-medium ${isAffordable ? "text-foreground" : "text-brand-gold-100 font-extrabold"}`}>
                                                        {cost > 0 ? cost : "Free"}
                                                    </span>
                                                    {cost > 0 && (
                                                        <Coins className="w-4 h-4 font-bold theme-accent-text shrink-0" />
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {isInsufficientCoins && (
                                    <p className="mt-3 text-center text-xs font-semibold text-brand-gold-100">
                                        Insufficient coins. You need {selectedCost} coins ({userCoins} available).
                                    </p>
                                )}

                                {errorMessage && (
                                    <p className="mt-3 text-center text-xs font-semibold text-red-400">
                                        {errorMessage}
                                    </p>
                                )}

                                {/* Save Button */}
                                <div className={isInsufficientCoins || errorMessage ? "mt-3" : "mt-8"}>
                                    <Button
                                        type="button"
                                        disabled={isInsufficientCoins || isSubmitting}
                                        className="theme-cta-btn text-base h-12 w-full font-semibold rounded-2xl shadow-lg transition-all active:scale-95 cursor-pointer"
                                        onClick={handleSaveClick}
                                    >
                                        {isSubmitting ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Saving...
                                            </span>
                                        ) : (
                                            t.saveProfile || "Save Profile"
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Coins Deduction Confirmation Popup */}
            <AnimatePresence>
                {showRedeemConfirm && (
                    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => {
                                if (!isSubmitting) setShowRedeemConfirm(false);
                            }}
                            className="theme-popup-backdrop fixed inset-0"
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
                                onClick={() => {
                                    if (!isSubmitting) setShowRedeemConfirm(false);
                                }}
                                disabled={isSubmitting}
                                className="theme-popup-close absolute top-4 right-4 z-20 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-50"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="flex flex-col items-center">
                                <Coins className="w-12 h-12 theme-accent-text mb-3" />
                                <h3 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                                    Redeem Avatar
                                </h3>
                                <p className="text-sm theme-muted-text font-semibold leading-relaxed">
                                    <span className="font-bold theme-accent-text">
                                        {effectiveCost}
                                    </span>{" "}
                                    coins will be deducted from your account.
                                </p>
                            </div>

                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => void performSave(effectiveCost)}
                                className="theme-cta-btn mt-5 w-full py-3 rounded-2xl font-semibold text-base cursor-pointer active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>Redeeming...</span>
                                    </>
                                ) : (
                                    "Redeem Now"
                                )}
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Congratulations Popup */}
            <AnimatePresence>
                {showCongrats && (
                    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCloseAll}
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
                                onClick={handleCloseAll}
                                className="theme-popup-close absolute top-4 right-4 z-20 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="flex flex-col items-center">
                                <Trophy className="w-12 h-12 theme-accent-text mb-3" />
                                <h3 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                                    Congratulations
                                </h3>
                                <p className="text-sm theme-muted-text font-semibold leading-relaxed">
                                    {congratsDescription}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleCloseAll}
                                className="theme-cta-btn mt-5 w-full py-3 rounded-2xl font-semibold text-base cursor-pointer active:scale-95 transition-all"
                            >
                                OK
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default PopupAvatarSelectorNew;