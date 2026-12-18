import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    Target,
    Play,
    Trophy,
    Sparkles,
    X,
    AlertTriangle,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import {
    fetchJazzTargetInfoThunk,
    fetchJazzPlayerTargetsThunk,
    resetJazzExitTarget,
} from "@/features/jazzTarget/jazzTargetSlice";
import { playJazzGameThunk } from "@/features/jazzGame/jazzGameSlice";
import { getRewardDisplayInfo, RewardIcon } from "@/utils/rewardUtils";
import { BottomNavBarNew } from "./BottomNavBarNew";
import GameViewerNew from "./GameViewerNew";
import { resolveUserAvatar } from "@/utils/userUtils";
import { PopupCorners } from "./ui/PopupCorners";

const decodePhpText = (raw?: string | null): string => {
    if (!raw) return "";
    try {
        return decodeURIComponent(String(raw).replace(/\+/g, " "))
            .replace(/\\/g, "")
            .trim();
    } catch {
        return String(raw).replace(/\+/g, " ").replace(/\\/g, "").trim();
    }
};

const getBannerImageUrl = (rawImage?: string | null, fallback?: string): string => {
    if (rawImage) {
        const cleaned = String(rawImage).replace(/\\/g, "").trim();
        if (
            cleaned.startsWith("http://") ||
            cleaned.startsWith("https://") ||
            cleaned.startsWith("/")
        ) {
            return cleaned;
        }
        return `http://jazzgplapi.gamenow.com.pk/uploads/3Dwebp/character/${cleaned}`;
    }
    return fallback || "/assets/images/knideNinja-portrait.png";
};

const TargetInfoPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const { targetInfoData, targetInfoStatus, exitTargetResult } = useAppSelector(
        (state) => state.jazzTarget
    );
    const { data: jazzHomeData } = useAppSelector((state) => state.jazzHome);
    const { profileInfo } = useAppSelector((state) => state.jazzProfile);
    const avatar = resolveUserAvatar(profileInfo, jazzHomeData);

    const [isDarkTheme, setIsDarkTheme] = useState(true);
    useEffect(() => {
        const isDark = document.documentElement.classList.contains("dark");
        setIsDarkTheme(isDark);
        const observer = new MutationObserver(() => {
            setIsDarkTheme(document.documentElement.classList.contains("dark"));
        });
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["class"],
        });
        return () => observer.disconnect();
    }, []);

    const stateData = (location.state as {
        game_id?: string | number;
        gameboost_id?: string | number;
        target_score?: string | number;
        target_reward?: string | number;
        target_reward_type?: string | number;
        bannerImage?: string;
        gameTitle?: string;
    } | null) || null;

    const gameId =
        stateData?.game_id ||
        targetInfoData?.gameInfo?.game_id ||
        targetInfoData?.userTargets?.player_game_id;

    const [loading, setLoading] = useState<boolean>(false);
    const [launchingGame, setLaunchingGame] = useState<boolean>(false);
    const [playUrl, setPlayUrl] = useState<string>("");
    const [targetSaveScoreTime, setTargetSaveScoreTime] = useState<string>("");
    const [isPlayingFrame, setIsPlayingFrame] = useState<boolean>(false);

    // Result / Status Modals matching target_game_info.php
    const [showAlreadyAchievedModal, setShowAlreadyAchievedModal] = useState<boolean>(false);
    const [exitModalData, setExitModalData] = useState<any | null>(null);

    // Fetch target game info if needed
    useEffect(() => {
        if (stateData?.game_id) {
            const currentId =
                targetInfoData?.gameInfo?.game_id ||
                targetInfoData?.userTargets?.player_game_id;
            if (!targetInfoData || String(currentId) !== String(stateData.game_id)) {
                setLoading(true);
                dispatch(
                    fetchJazzTargetInfoThunk({ gameId: stateData.game_id, type: "target" })
                ).finally(() => setLoading(false));
            }
        }
    }, [stateData?.game_id, dispatch]);

    useEffect(() => {
        if (targetInfoStatus === "success" || targetInfoStatus === "failed") {
            setLoading(false);
        }
    }, [targetInfoData, targetInfoStatus]);

    useEffect(() => {
        if (exitTargetResult) {
            setExitModalData(exitTargetResult);
        }
    }, [exitTargetResult]);

    const gameInfo = targetInfoData?.gameInfo || {};
    const userTargets = targetInfoData?.userTargets || {};
    const targetAchieved = Number(targetInfoData?.target_achieved || 0);
    const targetGameId = String(targetInfoData?.target_game_id || "");

    const resolvedGameId = gameInfo?.game_id || userTargets?.player_game_id || gameId;
    const resolvedGameboostId =
        gameInfo?.game_gameboost_id ||
        userTargets?.player_gameboost_id ||
        stateData?.gameboost_id ||
        resolvedGameId;

    const gameTitle =
        decodePhpText(gameInfo?.game_name || userTargets?.player_game_name) ||
        stateData?.gameTitle ||
        "Target Challenge";
    const categoryName = decodePhpText(gameInfo?.category_name);
    const bannerImage = getBannerImageUrl(
        gameInfo?.game_image,
        stateData?.bannerImage
    );

    const targetScore =
        userTargets?.player_target ?? stateData?.target_score ?? "0";
    const formattedTargetScore = !Number.isNaN(
        Number(String(targetScore).replace(/,/g, ""))
    )
        ? Number(String(targetScore).replace(/,/g, "")).toLocaleString()
        : String(targetScore);

    const rewardType =
        userTargets?.player_target_reward_type ?? stateData?.target_reward_type ?? "1";
    const rewardAmount =
        userTargets?.player_target_reward ?? stateData?.target_reward ?? "0";

    const rewardInfo = getRewardDisplayInfo({
        fee_reward_type: rewardType,
        fee_prize_1: rewardAmount,
    });

    const gameDescription = decodePhpText(gameInfo?.game_description);
    const gameHelp = decodePhpText(gameInfo?.game_help);
    const gameTip = decodePhpText(gameInfo?.game_tip);

    const handlePlayTargetGame = async () => {
        if (launchingGame) return;

        if (targetAchieved === 1) {
            setShowAlreadyAchievedModal(true);
            return;
        }

        if (!resolvedGameId) return;

        setLaunchingGame(true);
        try {
            const playRes: any = await dispatch(
                playJazzGameThunk({ gameId: resolvedGameId, type: "target" })
            ).unwrap();
            const data = playRes?.data || playRes || {};

            const scoreTime =
                playRes?.saveScoreTime ?? data?.saveScoreTime ?? "";
            setTargetSaveScoreTime(scoreTime);

            const playerProfileId =
                data?.playerProfileId ||
                data?.player_profile_id ||
                (profileInfo as any)?.userInfo?.user_skillpod_player_id ||
                (jazzHomeData as any)?.userInfo?.user_skillpod_player_id ||
                sessionStorage.getItem("userId") ||
                "test-player";

            const gameboostId =
                data?.gameInfo?.game_gameboost_id || resolvedGameboostId;

            const resolvedUrl =
                data?.game_play_link ||
                data?.play_link ||
                `https://games.igpl.pro/xml-api/play-game?partnercode=test-001&playerid=${playerProfileId}&gameid=${gameboostId}`;

            setPlayUrl(resolvedUrl);
            setIsPlayingFrame(true);
        } catch (err) {
            console.error("Failed to start target game:", err);
        } finally {
            setLaunchingGame(false);
        }
    };

    const handleExitTargetFrame = (exitRes?: any) => {
        setIsPlayingFrame(false);
        setPlayUrl("");

        if (exitRes) {
            const normalized = exitRes?.data
                ? { status: exitRes.status, message: exitRes.message, ...exitRes.data }
                : exitRes;
            setExitModalData(normalized);
        }

        // Refresh target info and player targets list
        if (resolvedGameId) {
            dispatch(
                fetchJazzTargetInfoThunk({ gameId: resolvedGameId, type: "target" })
            );
        }
        dispatch(fetchJazzPlayerTargetsThunk());
    };

    const handleCloseExitModal = () => {
        setExitModalData(null);
        dispatch(resetJazzExitTarget());
    };

    const isLoadingInitial = loading || (targetInfoStatus === "loading" && !targetInfoData);

    return (
        <>
            <div
                className="theme-page max-w-[480px] mx-auto min-h-screen w-full relative shadow-2xl overflow-y-auto overflow-x-hidden"
            >
                {/* Ambient Blur Background */}
                {!isLoadingInitial && isDarkTheme && (
                    <div className="absolute inset-0 z-0 pointer-events-none">
                        <img
                            src="/assets/images/02.png"
                            alt=""
                            className="w-full h-full object-cover blur-3xl opacity-15"
                        />
                    </div>
                )}

                {/* Loading Skeleton */}
                <AnimatePresence>
                    {isLoadingInitial && (
                        <motion.div
                            initial={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="theme-page absolute inset-0 z-50 flex flex-col p-4 space-y-6"
                        >
                            <div className="relative aspect-[16/10] bg-muted/40 rounded-2xl animate-pulse flex items-center justify-between p-4">
                                <div className="w-10 h-10 bg-muted/50 rounded-xl" />
                                <div className="w-24 h-6 bg-muted/50 rounded-lg" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="h-24 bg-muted/20 border border-border/20 rounded-2xl animate-pulse" />
                                <div className="h-24 bg-muted/20 border border-border/20 rounded-2xl animate-pulse" />
                            </div>
                            <div className="h-32 bg-muted/20 rounded-2xl animate-pulse" />
                            <div className="h-12 bg-muted/40 rounded-full animate-pulse" />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Main Content */}
                {!isLoadingInitial && (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="w-full flex flex-col relative z-10 pb-8"
                    >
                        {/* 1. Complete Image Banner Header - Full Width, Native Aspect ratio */}
                        <div
                            className={`relative w-full flex items-center justify-center ${isDarkTheme ? "border-white/10" : "bg-[#fffbeb] border-slate-100"}`}
                            style={{ background: isDarkTheme ? "" : "radial-gradient(circle, rgba(254,203,19,0.15) 0%, rgba(255,255,255,1) 70%)" }}
                        >
                            {/* Complete Image */}
                            <img
                                src={bannerImage}
                                alt={gameTitle}
                                className="object-cover"
                                onError={(e) => {
                                    if (
                                        stateData?.bannerImage &&
                                        (e.target as HTMLImageElement).src !== stateData.bannerImage
                                    ) {
                                        (e.target as HTMLImageElement).src = stateData.bannerImage;
                                    } else {
                                        (e.target as HTMLImageElement).src =
                                            "/assets/images/knideNinja-portrait.png";
                                    }
                                }}
                            />

                            {/* Floating control buttons */}
                            <div className="absolute inset-x-0 top-0 p-3 pr-1 flex items-center justify-between z-20 w-full">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="theme-header-btn w-12 h-12 rounded-xl flex items-center justify-center shadow-md active:scale-95 transition-all pointer-events-auto cursor-pointer shrink-0"
                                    aria-label="Back"
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                </button>

                                <div
                                    onClick={() => navigate("/settingsStatic")}
                                    className="w-16 h-16 -my-2 flex-shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition-all hover:scale-105"
                                >
                                    <img
                                        src={`/assets/users/${avatar}`}
                                        className="w-full h-full object-cover"
                                        alt="Avatar"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = "/assets/users/9.png";
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Glassmorphic Content overlapping the bottom of the image header container */}
                        <div className="px-2 -mt-[40%] relative z-20 space-y-5">
                            <div
                                className="theme-overlay-panel rounded-3xl shadow-xl p-5 space-y-5 relative"
                            >
                                {/* Play Button floating on top right, overlapping bottom of image banner header */}
                                <motion.button
                                    disabled={launchingGame}
                                    onClick={handlePlayTargetGame}
                                    className={`theme-cta-btn absolute -top-6 right-6 h-10 px-5 rounded-full active:scale-95 transition-all flex items-center justify-center gap-1.5 z-30 font-bold text-base shadow-md ${launchingGame ? "opacity-70 pointer-events-none cursor-not-allowed" : "cursor-pointer"}`}
                                    animate={{ scale: [0.95, 1.05, 0.95] }}
                                    transition={{
                                        duration: 1.6,
                                        repeat: Infinity,
                                        ease: "easeInOut",
                                    }}
                                >
                                    <Play className="w-4 h-4 fill-current stroke-[2.5]" />
                                    <span>Play</span>
                                </motion.button>

                                {/* Stats Grid row (Target Score, Win up to) */}
                                <div
                                    className="theme-subcard grid grid-cols-2 items-stretch gap-1 rounded-2xl p-2 text-center shadow-sm dark:shadow-none"
                                >
                                    {/* Target Score Column */}
                                    <div className="flex flex-col items-center justify-between h-full min-w-0 px-1 py-1">
                                        <div className="flex-1 flex flex-col items-center justify-center w-full min-w-0">
                                            <div className="h-7 flex items-center justify-center shrink-0">
                                                <Target className="w-5 h-5 theme-accent-text" />
                                            </div>
                                            <span className="text-sm font-medium shrink-0 whitespace-nowrap theme-muted-text">
                                                Target Score
                                            </span>
                                        </div>
                                        <span className="text-sm sm:text-sm mt-1 font-bold leading-tight break-words w-full theme-accent-text">
                                            {formattedTargetScore}
                                        </span>
                                    </div>

                                    {/* Win Up To Column */}
                                    <div className="flex flex-col items-center justify-between h-full min-w-0 px-1 py-1">
                                        <div className="flex-1 flex flex-col items-center justify-center w-full min-w-0">
                                            <div className="h-7 flex items-center justify-center shrink-0">
                                                <RewardIcon
                                                    kind={rewardInfo.kind}
                                                    className="w-5 h-5 theme-accent-text"
                                                />
                                            </div>
                                            <span className="text-sm font-medium shrink-0 whitespace-nowrap theme-muted-text">
                                                Win up to
                                            </span>
                                        </div>
                                        <span className="text-sm sm:text-sm mt-1 font-bold leading-tight break-words w-full theme-accent-text">
                                            {rewardInfo.label}
                                        </span>
                                    </div>
                                </div>

                                {/* How to Play */}
                                <div className="space-y-1.5">
                                    <h3 className="text-xs font-bold uppercase tracking-wider theme-accent-text">
                                        How to Play
                                    </h3>
                                    <div className="theme-subcard text-xs leading-relaxed font-medium rounded-2xl p-3.5 shadow-sm dark:shadow-none">
                                        <div>
                                            <p className="text-foreground/80 text-sm sm:text-sm">
                                                {gameDescription || "Play the game and reach the target score to win exciting rewards!"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Help */}
                                {gameHelp && (
                                    <div className="space-y-1.5">
                                        <h3 className="text-xs font-bold uppercase tracking-wider theme-accent-text">
                                            Help
                                        </h3>
                                        <div className="theme-subcard text-xs leading-relaxed font-medium rounded-2xl p-3.5 shadow-sm dark:shadow-none">
                                            <div>
                                                <p className="text-foreground/80 text-sm sm:text-sm">
                                                    {gameHelp}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Tips */}
                                {gameTip && (
                                    <div className="space-y-1.5">
                                        <h3 className="text-xs font-bold uppercase tracking-wider theme-accent-text">
                                            Tips
                                        </h3>
                                        <div className="theme-subcard text-xs leading-relaxed font-medium rounded-2xl p-3.5 shadow-sm dark:shadow-none">
                                            <div>
                                                <p className="text-foreground/80 text-xs sm:text-sm">
                                                    {gameTip}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Primary Play Game Button */}
                                <button
                                    disabled={launchingGame}
                                    onClick={handlePlayTargetGame}
                                    className="theme-cta-btn w-full py-3.5 rounded-2xl font-bold text-base shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                                >
                                    <Play className="w-4 h-4 fill-current" />
                                    <span>Play Game</span>
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>

            {!isPlayingFrame && <BottomNavBarNew />}

            {/* Target Game Viewer Overlay */}
            {isPlayingFrame && playUrl && (
                <GameViewerNew
                    isTarget={true}
                    url={playUrl}
                    name={gameTitle}
                    orientation={gameInfo?.game_screen === "1" ? "Portrait" : "Landscape"}
                    game={{
                        game_id: resolvedGameId,
                        gameboost_id: resolvedGameboostId,
                        gameInfo,
                        saveScoreTime: targetSaveScoreTime,
                        type: "target",
                    }}
                    onClose={handleExitTargetFrame}
                />
            )}

            {/* Already Achieved Modal */}
            <AnimatePresence>
                {showAlreadyAchievedModal && (
                    <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowAlreadyAchievedModal(false)}
                            className="theme-popup-backdrop absolute inset-0"
                        />
                        <motion.div
                            initial={{ scale: 0.85, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.85, opacity: 0, y: 20 }}
                            className="theme-popup-card w-full max-w-sm rounded-[2.5rem] p-6 relative overflow-hidden z-10 flex flex-col items-center text-center"
                        >
                            <PopupCorners />
                            <button
                                onClick={() => setShowAlreadyAchievedModal(false)}
                                className="theme-popup-close absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            <Trophy className="w-12 h-12 theme-accent-text mx-auto mb-3" />
                            <h3 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                                {targetGameId && String(targetGameId) === String(resolvedGameId)
                                    ? "Game Target Achieved!"
                                    : "Daily Target Achieved!"}
                            </h3>
                            <p className="text-sm theme-muted-text font-semibold leading-relaxed">
                                {targetGameId && String(targetGameId) === String(resolvedGameId)
                                    ? `You have already achieved this target and won ${rewardInfo.label}. Please come back tomorrow to win more!`
                                    : "You have already achieved today's target challenge. Come back tomorrow to win more!"}
                            </p>
                            <button
                                onClick={() => setShowAlreadyAchievedModal(false)}
                                className="theme-cta-btn mt-5 w-full py-3 rounded-2xl font-bold text-base cursor-pointer active:scale-95"
                            >
                                Got It
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Target Exit Result Modal (Achieved vs Not Achieved) */}
            <AnimatePresence>
                {exitModalData && (
                    <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCloseExitModal}
                            className="theme-popup-backdrop absolute inset-0"
                        />
                        <motion.div
                            initial={{ scale: 0.85, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.85, opacity: 0, y: 20 }}
                            className="theme-popup-card w-full max-w-sm rounded-[2.5rem] p-6 relative overflow-hidden z-10 flex flex-col items-center text-center"
                        >
                            <PopupCorners />
                            <button
                                onClick={handleCloseExitModal}
                                className="theme-popup-close absolute top-4 right-4 z-20 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            {Number(exitModalData?.target_achieved) === 1 ? (
                                <div className="flex flex-col items-center">
                                    <Trophy className="w-12 h-12 theme-accent-text mb-3" />
                                    <h3 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                                        Great Job!
                                    </h3>
                                    <p className="text-sm theme-muted-text font-semibold leading-relaxed">
                                        You scored{" "}
                                        <span className="font-bold theme-accent-text">
                                            {Number(exitModalData?.current_score || 0).toLocaleString()}
                                        </span>{" "}
                                        and won{" "}
                                        <span className="font-bold theme-accent-text">
                                            {(() => {
                                                if (exitModalData?.reward?.reward_value) {
                                                    const val = exitModalData.reward.reward_value;
                                                    const rType = String(exitModalData.reward.reward_type || "").toLowerCase();
                                                    if (rType.includes("coin")) return `${val} Reward Coins`;
                                                    if (rType.includes("data") || rType.includes("gb")) return `${val} GB Data`;
                                                    if (rType.includes("topup") || rType.includes("talktime")) return `Rs ${val} Topup`;
                                                    if (rType.includes("voucher") || rType.includes("coupon")) return `Rs ${val} Voucher`;
                                                    return getRewardDisplayInfo({
                                                        fee_reward_type: rewardType,
                                                        fee_prize_1: val,
                                                    }).label;
                                                }
                                                return rewardInfo.label;
                                            })()}
                                        </span>
                                        !
                                    </p>
                                    {(String(rewardType) === "2" || String(rewardType) === "3") && (
                                        <p className="text-xs theme-muted-text font-semibold mt-2">
                                            You will receive a confirmation message soon from operator.
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center">
                                    <AlertTriangle className="w-12 h-12 text-amber-500 dark:text-amber-400 mb-3" />
                                    <h3 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                                        Target Not Achieved
                                    </h3>
                                    <p className="text-sm theme-muted-text font-semibold leading-relaxed">
                                        You scored{" "}
                                        <span className="font-bold theme-accent-text">
                                            {Number(exitModalData?.current_score || 0).toLocaleString()}
                                        </span>
                                        . Keep going to reach Target Score{" "}
                                        <span className="font-bold theme-accent-text">
                                            {Number(
                                                exitModalData?.target_score || targetScore || 0
                                            ).toLocaleString()}
                                        </span>{" "}
                                        and win{" "}
                                        <span className="font-bold theme-accent-text">
                                            {rewardInfo.label}
                                        </span>
                                        !
                                    </p>
                                </div>
                            )}

                            <button
                                onClick={handleCloseExitModal}
                                className="theme-cta-btn mt-5 w-full py-3 rounded-2xl font-semibold text-base cursor-pointer active:scale-95"
                            >
                                {Number(exitModalData?.target_achieved) === 1 ? "Awesome!" : "Try Again"}
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default TargetInfoPage;
