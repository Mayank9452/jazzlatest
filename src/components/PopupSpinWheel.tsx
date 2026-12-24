"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wifi, Sparkles, Trophy, X, LoaderPinwheel } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import {
    fetchJazzSpinWinInfoThunk,
    fetchJazzSpinJSONThunk,
    processJazzSpinWinThunk
} from "../features/jazzSpinWin/jazzSpinWinSlice";
import { fetchJazzProfileThunk } from "../features/jazzProfile/jazzProfileSlice";
import { PopupCorners } from "./ui/PopupCorners";
import { SpinWonPrizeLine } from "@/utils/rewardUtils";

interface PopupSpinWheelProps {
    isShow: boolean;
    onClose: () => void;
}

const parseReward = (text: string) => {
    const match = text.match(/(\d[\d,.]*)/);
    if (!match) {
        return { numberStr: text, unitStr: "", hasNumber: false };
    }
    const numberStr = match[1];
    const numberIndex = text.indexOf(numberStr);
    const afterText = text.slice(numberIndex + numberStr.length).trim();
    const nextWordMatch = afterText.match(/^([^\s]+)/);
    const unitStr = nextWordMatch ? nextWordMatch[1] : "";
    return { numberStr, unitStr, hasNumber: true };
};

// Lazy-initialize audio assets
let spinSoundObj: HTMLAudioElement | null = null;
let successSoundObj: HTMLAudioElement | null = null;
let loseSoundObj: HTMLAudioElement | null = null;

const getSpinSound = () => {
    if (!spinSoundObj) {
        spinSoundObj = new Audio("/assets/audio/client-spin.mp3");
    }
    return spinSoundObj;
};

const getSuccessSound = () => {
    if (!successSoundObj) {
        successSoundObj = new Audio("/assets/audio/success.mp3");
    }
    return successSoundObj;
};

const getLoseSound = () => {
    if (!loseSoundObj) {
        loseSoundObj = new Audio("/assets/audio/lose.mp3");
    }
    return loseSoundObj;
};

export const PopupSpinWheel: React.FC<PopupSpinWheelProps> = ({ isShow, onClose }) => {
    const dispatch = useAppDispatch();
    const { spinWinInfo, spinJSON, infoStatus, jsonStatus } = useAppSelector((state) => state.jazzSpinWin);

    const [result, setResult] = useState<any | null>(null);
    const [rotation, setRotation] = useState(0);
    const [isSpinning, setIsSpinning] = useState(false);
    const [isWheelReady, setIsWheelReady] = useState(true);
    const [status, setStatus] = useState("idle"); // idle / success / lose
    const successInterval = 5000;

    const restrictedMessage =
        spinWinInfo?.status === false
            ? (spinWinInfo?.message || "Sorry, You already used Spin & Win today. Come back tomorrow to spin again.")
            : typeof spinWinInfo?.restricted_access === "string" && spinWinInfo.restricted_access.trim()
                ? spinWinInfo.restricted_access.trim()
                : "";
    const isRestricted = spinWinInfo?.status === false || Boolean(restrictedMessage);

    const fetchPopupSpinData = async () => {
        if (spinJSON && spinWinInfo) {
            setIsWheelReady(true);
            return;
        }
        setIsWheelReady(false);
        try {
            if (!spinJSON && jsonStatus !== "loading") {
                await dispatch(fetchJazzSpinJSONThunk());
            }

            if (!spinWinInfo && infoStatus !== "loading") {
                await dispatch(fetchJazzSpinWinInfoThunk());
            }

            setIsWheelReady(true);
        } catch (err) {
            console.error("Failed to fetch popup spin data:", err);
            setIsWheelReady(true);
        }
    };

    useEffect(() => {
        if (isShow) {
            fetchPopupSpinData();
        }
    }, [isShow]);

    const handleCloseWinPopup = () => {
        getSuccessSound().pause();
        getSuccessSound().currentTime = 0;
        setResult(null);
        setStatus("idle");
        setRotation(0);
        dispatch(fetchJazzSpinWinInfoThunk());
        onClose();
    };

    const defaultSegments = ["100", "50", "200", "50", "300", "400", "450", "500", "10", "100"];
    const defaultColors = [
        "#FF3D00", "#FFD600", "#00E5FF", "#7C4DFF",
        "#00E676", "#FF6D00", "#AA00FF", "#00B0FF"
    ];

    const rawRewards = spinJSON?.segmentValuesArray || [];
    const rewards = rawRewards.length > 0
        ? (rawRewards.length % 2 !== 0
            ? [...rawRewards, { ...rawRewards[0], id: rawRewards[0].id + "_dup" }]
            : rawRewards)
        : defaultSegments.map((val, idx) => ({ id: String(idx + 1), value: val, resultText: `YOU WON ${val} COINS` }));

    const segmentCount = rewards.length || 10;
    const angle = 360 / segmentCount;
    const colors = spinJSON?.colorArray?.slice(0, rewards.length) || defaultColors;

    const handleSpin = async () => {
        if (isSpinning || !isWheelReady || isRestricted) {
            return;
        }

        try {
            setIsWheelReady(false);
            setIsSpinning(true);
            getSpinSound().currentTime = 0;
            getSpinSound().play().catch(() => { });
            setResult(null);
            setStatus("idle");

            const randomIndex = Math.floor(Math.random() * rewards.length);
            const rawSelected = rewards[randomIndex];
            const rawId = String(rawSelected.id).replace("_dup", "");
            const selectedSegment = {
                ...rawSelected,
                id: Number(rawId),
                name: rawSelected.resultText || `${rawSelected.value} Coins`,
            };

            const targetAngle = 360 - randomIndex * angle;
            const currentMod = ((rotation % 360) + 360) % 360;
            const delta = (targetAngle - currentMod + 360) % 360;
            const final = rotation + 5 * 360 + delta;

            setTimeout(() => {
                setRotation(final);
            }, 50);

            setTimeout(() => {
                getSpinSound().pause();
            }, successInterval + 250);

            setTimeout(async () => {
                setIsSpinning(false);

                let backendResult: any = null;
                try {
                    const actionRes: any = await dispatch(processJazzSpinWinThunk(rawId)).unwrap();
                    backendResult = actionRes?.data || actionRes;
                    dispatch(fetchJazzProfileThunk());
                } catch (err) {
                    console.error("Failed to process spin result:", err);
                }

                const finalResult = {
                    ...selectedSegment,
                    name:
                        backendResult?.resultText ||
                        backendResult?.message ||
                        selectedSegment.name,
                    prize: backendResult?.prize || selectedSegment.value,
                };

                setResult(finalResult);

                if (finalResult?.id !== 0 && rawSelected?.win !== false) {
                    getSpinSound().pause();
                    getSuccessSound().currentTime = 0;
                    getSuccessSound().play().catch(() => { });
                    setStatus("success");
                } else {
                    setTimeout(() => {
                        getLoseSound().currentTime = 0;
                        getLoseSound().play().catch(() => { });
                        setStatus("lose");

                        setTimeout(() => {
                            setRotation(0);
                            getLoseSound().pause();
                            setStatus("idle");
                            setResult(null);
                            setIsWheelReady(true);
                        }, successInterval);
                    }, 500);
                }
            }, successInterval + 750);
        } catch (error) {
            console.error("error::", error);
            setIsSpinning(false);
            setIsWheelReady(true);
            getSpinSound().pause();
        }
    };

    return (
        <AnimatePresence>
            {isShow && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[95000] flex items-center justify-center bg-black/60 backdrop-blur-[6px] p-4 overflow-y-auto"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 30, scale: 0.95 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative bg-transparent flex flex-col items-center gap-4 w-full max-w-sm"
                    >
                        {/* Wheel Container */}
                        <div className="flex flex-col items-center space-y-4 w-full">
                            <div className="relative mt-0 flex flex-col items-center">
                                <div className="relative flex flex-col gap-0 items-center">
                                    <div className="px-[50px] sm:px-[65px] pb-8 pt-5 relative flex flex-col gap-8 items-center">
                                        <div className="relative flex flex-col items-center">
                                            <div className="relative">
                                                {/* Wheel Layout identical to SpinWheelUpdatedVoucher */}
                                                <div className="h-[17rem] sm:h-80 aspect-square rounded-full shadow-[0_0_25px_35px_rgba(255,202,32,0.2)] dark:shadow-[0_0_25px_35px_rgba(255,202,32,0.45)] custom-box">
                                                    <div
                                                        className="absolute h-[6.25rem] sm:h-[8rem] z-[60] top-[0%] start-[50%] translate-x-[-45%] sm:translate-x-[-41%] translate-y-[-65%] sm:translate-y-[-58%] flex items-center justify-center"
                                                        style={{ opacity: "1" }}
                                                    >
                                                        <img
                                                            src="/assets/images/iconspin.png"
                                                            className="h-full w-full object-contain drop-shadow-[0px_8px_4px_rgba(0,0,0,1)]"
                                                            alt=""
                                                            loading="lazy"
                                                        />
                                                    </div>

                                                    {/* Stars and Lights ring */}
                                                    <div
                                                        className="h-[calc(100%+50px)] aspect-square overflow-hidden absolute top-[50%] start-[50%] z-[55] rounded-full"
                                                        style={{
                                                            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                                                            transition: isSpinning ? `transform ${successInterval}ms cubic-bezier(0.25, 0.1, 0.25, 1)` : "none",
                                                            transformOrigin: "center center",
                                                        }}
                                                    >
                                                        {Array(23)
                                                            .fill(0)
                                                            .map((_, index: number) => {
                                                                const arrayLength = 360 / 23;
                                                                const rotation = arrayLength * index - arrayLength / 2;
                                                                const defValue = window.innerWidth < 645 ? -5 : -6.4;
                                                                const bt = defValue + (segmentCount - 5) * 8.9;
                                                                const pt = -3 + (segmentCount - 5) * -1.2;

                                                                return (
                                                                    <div
                                                                        key={index}
                                                                        className={cn(
                                                                            "segment absolute w-1/2 h-1/2 top-0 left-[50%] origin-bottom-right text-xs font-semibold text-black text-center flex items-end justify-center pb-2 overflow-hidden text-white"
                                                                        )}
                                                                        style={{
                                                                            transform: `rotate(${rotation}deg) skewY(-${90 - angle}deg)`,
                                                                        }}
                                                                    >
                                                                        <div
                                                                            className="absolute inset-0 flex gap-2 items-center justify-center bottom-0 h-full"
                                                                            style={{
                                                                                transform: `skewY(${90 - angle}deg) rotate(${angle / 2}deg) translate(${pt}%, ${bt}%)`,
                                                                            }}
                                                                        >
                                                                            <div
                                                                                className="relative h-[15px] aspect-square rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#fff9d1] to-[#927f02] shadow-[0px_5.5px_1px_-2.5px_rgba(0,0,0,1)] mb-1 before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-full before:shadow-[-2px_-3px_8px_0px_rgba(255,255,255,1)] after:content-[''] after:absolute after:top-0 after:left-0 after:w-full after:h-full after:rounded-full after:shadow-[0px_0px_4px_4px_rgba(255,255,255,.25)]"
                                                                                style={{
                                                                                    transform: `rotate(-${index * arrayLength + 35}deg)`,
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                    </div>

                                                    {/* Wheel Outer ring and segments */}
                                                    <div
                                                        className="relative h-full w-full overflow-hidden rounded-full outline outline-[#ffca20] outline-[20px] border-[6px] border-black"
                                                        style={{ borderStyle: "inset" }}
                                                    >
                                                        <div className="absolute z-[51] h-full w-full rounded-full border-[5px] border-white shadow-[inset_0_0_10px_4px_rgba(23,24,53,.81)]" />

                                                        {/* Spinning segments container */}
                                                        <div
                                                            className="w-full h-full bg-black"
                                                            style={{
                                                                transform: `rotate(${rotation}deg)`,
                                                                transition: isSpinning ? `transform ${successInterval}ms cubic-bezier(0.25, 0.1, 0.25, 1)` : "none",
                                                                transformOrigin: "center center",
                                                            }}
                                                        >
                                                            {rewards.length > 0 &&
                                                                rewards.map((segment: any, index: number) => {
                                                                    const rotation = angle * index - angle / 2;
                                                                    const pt = 8 * segmentCount - 30;
                                                                    const ps = (segmentCount * 15) / 10;
                                                                    const text = segment?.value;

                                                                    return (
                                                                        <div
                                                                            key={index}
                                                                            className={`segment absolute w-1/2 h-1/2 top-0 left-[50%] origin-bottom-right text-xs font-semibold text-center flex items-end justify-center pb-2 ${isSpinning ? "opacity-40" : ""} ${result ? (result?.id === segment?.id ? "opacity-100" : "opacity-40") : ""} overflow-hidden`}
                                                                            style={{
                                                                                transform: `rotate(${rotation}deg) skewY(-${90 - angle}deg)`,
                                                                                background: colors[index % colors.length],
                                                                            }}
                                                                        >
                                                                            <div
                                                                                className="absolute inset-0 flex flex-col gap-2 items-start justify-center bottom-0 h-full pe-3"
                                                                                style={{
                                                                                    transform: `skewY(${90 - angle}deg) rotate(${360 - (90 - angle / 2)}deg) translate(-${pt}%, -${ps}%)`,
                                                                                }}
                                                                            >
                                                                                <div className="h-[1.4rem] sm:h-6 w-full absolute flex items-center justify-center top-[45.5%] sm:top-[47%] -start-5">
                                                                                    {segment?.id === 0 ? (
                                                                                        <span
                                                                                            className="text-[13px] sm:text-[15px] text-center font-pop font-extrabold px-2 pt-0.5 leading-tight break-words"
                                                                                            style={{
                                                                                                color: "#FFFFFF",
                                                                                                textShadow: "0px 1px 3px rgba(0,0,0,0.9), 0px 2px 6px rgba(0,0,0,0.9)",
                                                                                                transform: "rotate(90deg)",
                                                                                                position: "absolute",
                                                                                                maxWidth: "80px",
                                                                                                whiteSpace: "normal",
                                                                                            }}
                                                                                        >
                                                                                            {text}
                                                                                        </span>
                                                                                    ) : (() => {
                                                                                        const { numberStr, unitStr, hasNumber } = parseReward(text);
                                                                                        const isDataPack = text.toUpperCase().includes("MB") || text.toUpperCase().includes("GB");

                                                                                        if (!hasNumber) {
                                                                                            return (
                                                                                                <div
                                                                                                    className="flex flex-col items-center justify-start gap-1 text-center font-pop font-extrabold px-2"
                                                                                                    style={{
                                                                                                        color: "#FFFFFF",
                                                                                                        textShadow: "0px 1px 3px rgba(0,0,0,0.9), 0px 2px 6px rgba(0,0,0,0.9)",
                                                                                                        position: "absolute",
                                                                                                        left: "50%",
                                                                                                        top: "50%",
                                                                                                        transform: "translate(-50%, -50%) rotate(90deg)",
                                                                                                        width: "max-content",
                                                                                                        maxWidth: "90px",
                                                                                                        whiteSpace: "normal",
                                                                                                        height: "70px",
                                                                                                    }}
                                                                                                >
                                                                                                    <span className="text-[13px] sm:text-[15px] font-extrabold leading-tight break-words">
                                                                                                        {text}
                                                                                                    </span>
                                                                                                    {isDataPack ? (
                                                                                                        <Wifi className="w-9 h-9 sm:w-7 sm:h-7 text-white/95 drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]" />
                                                                                                    ) : (
                                                                                                        // <img
                                                                                                        //     src="/assets/images/img/gold-coin.png"
                                                                                                        //     alt={text}
                                                                                                        //     className="w-7 h-7 sm:w-6 sm:h-6 object-contain mt-1"
                                                                                                        //     loading="lazy"
                                                                                                        // />
                                                                                                        <></>
                                                                                                    )}
                                                                                                </div>
                                                                                            );
                                                                                        }
                                                                                        return (
                                                                                            <div
                                                                                                className="-ms-2 flex flex-col items-center justify-start gap-1 text-center font-pop font-extrabold px-2"
                                                                                                style={{
                                                                                                    color: "#FFFFFF",
                                                                                                    textShadow: "0px 1px 3px rgba(0,0,0,0.9), 0px 2px 6px rgba(0,0,0,0.9)",
                                                                                                    position: "absolute",
                                                                                                    left: "50%",
                                                                                                    top: "50%",
                                                                                                    transform: "translate(-50%, -50%) rotate(90deg)",
                                                                                                    width: "max-content",
                                                                                                    maxWidth: "90px",
                                                                                                    whiteSpace: "normal",
                                                                                                    height: "70px",
                                                                                                }}
                                                                                            >
                                                                                                <div className="flex items-baseline justify-center gap-1 leading-none">
                                                                                                    <span className="text-[16px] sm:text-lg font-black tracking-tight">
                                                                                                        {numberStr}
                                                                                                    </span>
                                                                                                    {unitStr && (
                                                                                                        <span className="text-[16px] sm:text-xs font-bold opacity-90 uppercase ml-0.5">
                                                                                                            {unitStr}
                                                                                                        </span>
                                                                                                    )}
                                                                                                </div>
                                                                                                {isDataPack ? (
                                                                                                    <Wifi className="w-9 h-9 sm:w-7 sm:h-7 text-white/95 drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]" />
                                                                                                ) : (
                                                                                                    // <img
                                                                                                    //     src="/assets/images/img/gold-coin.png"
                                                                                                    //     alt={text}
                                                                                                    //     className="w-7 h-7 sm:w-6 sm:h-6 object-contain mt-1"
                                                                                                    //     loading="lazy"
                                                                                                    // />
                                                                                                    <></>
                                                                                                )}
                                                                                            </div>
                                                                                        );
                                                                                    })()}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                        </div>

                                                        {/* Center Pointer and Spin click button */}
                                                        <div
                                                            onClick={handleSpin}
                                                            className={cn(
                                                                "absolute h-16 sm:h-20 aspect-square rounded-full flex flex-col justify-center items-center cursor-pointer shadow-lg select-none z-[80] transition-all hover:scale-105 active:scale-95 border-2 border-white",
                                                                isSpinning || !isWheelReady || isRestricted
                                                                    ? "bg-slate-400 cursor-not-allowed opacity-80"
                                                                    : "bg-gradient-to-b from-[#ffca20] to-[#dfa208]"
                                                            )}
                                                            style={{
                                                                top: "50%",
                                                                left: "50%",
                                                                transform: "translate(-50%, -50%)",
                                                            }}
                                                        >
                                                            <span className="font-extrabold text-[15px] sm:text-[17px] text-[#0b2f5f] uppercase tracking-wide">
                                                                {isSpinning ? "..." : "Spin"}
                                                            </span>
                                                        </div>

                                                        {/* Firework Celebration on Wheel */}
                                                        {["success"].includes(status) && (
                                                            <img
                                                                src="/assets/images/firework.gif"
                                                                className="w-full h-full absolute top-0 start-0 rounded-full z-[85] pointer-events-none"
                                                                alt=""
                                                                loading="lazy"
                                                            />
                                                        )}

                                                        {/* Lose / Try Again overlay circle */}
                                                        {["lose"].includes(status) && (
                                                            <div className="absolute inset-0 bg-[#000000eb] backdrop-blur-sm rounded-full flex flex-col justify-center items-center z-[85] overflow-hidden custom-box-animate">
                                                                <div className="absolute h-full w-full flex flex-col justify-center items-center gap-2 p-4">
                                                                    <img
                                                                        src="/assets/images/cat-cry.gif"
                                                                        className="w-[50%] h-[50%] rounded-full object-cover drop-shadow-md"
                                                                        alt=""
                                                                        loading="lazy"
                                                                    />
                                                                    <span className="font-black text-white text-md sm:text-lg max-w-[85%] text-center mt-2">
                                                                        Try Again Tomorrow!
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {isRestricted && (
                            <div className="w-full max-w-xs p-3 rounded-2xl bg-red-500/15 border border-red-400/30 text-[#FFCA20] text-center text-xs font-semibold">
                                {restrictedMessage}
                            </div>
                        )}

                        {/* Skip Button */}
                        <button
                            onClick={onClose}
                            className="mt-2 px-12 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/10 text-xs font-black uppercase tracking-wider transition-all active:scale-95 shadow-lg shadow-black/20"
                        >
                            Skip
                        </button>
                    </motion.div>

                    {/* Beautiful Celebration Win Popup */}
                    <AnimatePresence>
                        {result && result?.id !== 0 && ["success"].includes(status) && (
                            <div className="fixed inset-0 z-[96000] flex items-center justify-center p-4">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onClick={handleCloseWinPopup}
                                    className="theme-popup-backdrop absolute inset-0"
                                />

                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0, y: 24 }}
                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                    exit={{ scale: 0.85, opacity: 0, y: 24 }}
                                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="theme-popup-card w-full max-w-sm rounded-[2.5rem] p-6 relative overflow-hidden z-10 flex flex-col items-center text-center"
                                >
                                    <PopupCorners />
                                    <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-brand-yellow-100/20 blur-3xl pointer-events-none" />

                                    <button
                                        onClick={handleCloseWinPopup}
                                        className="theme-popup-close absolute top-4 right-4 z-20 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95"
                                        aria-label="Close"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>

                                    <div className="relative z-10 flex flex-col items-center">
                                        <LoaderPinwheel className="w-12 h-12 theme-accent-text animate-spin mb-3" />

                                        <h3 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                                            Congratulations!
                                        </h3>

                                        <SpinWonPrizeLine result={result} />

                                        <p className="text-sm theme-muted-text font-semibold leading-relaxed mt-1">
                                            Your spin reward has been credited to your account.
                                        </p>

                                        <button
                                            onClick={handleCloseWinPopup}
                                            className="theme-cta-btn mt-5 w-full py-3 rounded-2xl font-semibold text-lg shadow-lg active:scale-95 transition-all cursor-pointer"
                                        >
                                            Awesome!
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default PopupSpinWheel;
