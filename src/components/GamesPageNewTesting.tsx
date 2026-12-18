import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
    Gamepad2, Zap, Play, Compass, Flame, Map,
    Puzzle, Flag, ChevronRight, ChevronLeft, Trophy, Bolt,
    Star, Crown, Sparkles, TrendingUp, HelpCircle, ArrowLeft,
    Clock
} from "lucide-react";
import { BottomNavBar } from "./BottomNavBar";
import { useLanguage } from "./context/LanguageContext";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import { getJazzGamesPageCategories } from "@/features/jazzCategories/jazzCategoriesAPI";
import { getJazzRandomGames } from "@/features/jazzHome/jazzHomeAPI";
import { playJazzGameThunk } from "@/features/jazzGame/jazzGameSlice";
import { postJazzPlayGame } from "@/features/jazzGame/jazzGameAPI";
import { getSubscriptionUIState } from "@/utils/subscriptionUtils";
import PopupBannerUnsubscribe from "./PopupBannerUnsubscribe";
import LowBalancePopup from "./LowBalancePopup";
import GameViewerNew from "./GameViewerNew";
import WaitLoader from "./GameLoader";
import { BottomNavBarNew } from "./BottomNavBarNew";
import { resolveUserAvatar } from "@/utils/userUtils";

// ─── Play Store UI Constants (Locked to Brand Color Palette) ─────────────────

const ICON_MAP: Record<string, React.ElementType> = {
    Action: Zap,
    Adventure: Map,
    Arcade: Gamepad2,
    "Puzzle & Logic": Puzzle,
    "Sports & Racing": Flag,
};

// Gradients restricted to brand black, gray, yellow, and gold colors only
const GENRE_GRADIENTS: Record<string, string> = {
    Action: "from-[#DFA208] to-[#FFCA20]", // Gold to Yellow
    Adventure: "from-[#2B2B2B] to-[#DFA208]", // Dark Gray to Gold
    Arcade: "from-[#3D3D3D] to-[#FFD34B]", // Medium Gray to Yellow
    "Puzzle & Logic": "from-[#DFA208] to-[#2B2B2B]", // Gold to Dark Gray
    "Sports & Racing": "from-[#FFCA20] to-[#E6B53A]", // Yellow to Mid Gold
    Default: "from-[#2B2B2B] to-[#3D3D3D]", // Gray shades
};

// Deterministic mock data generators for Google Play Store style info
const getMockRating = (gameId: any) => {
    const num = Number(gameId) || 1;
    const seed = (num * 7) % 10;
    return (4.0 + seed * 0.1).toFixed(1);
};

const getMockSize = (gameId: any) => {
    const num = Number(gameId) || 1;
    const seed = (num * 13) % 80;
    return `${seed + 15} MB`;
};

const getMockDownloads = (gameId: any) => {
    const num = Number(gameId) || 1;
    const seed = (num * 17) % 5;
    const suffixes = ["100K+", "500K+", "1M+", "5M+", "10M+"];
    return suffixes[seed];
};

// Helper to extract the base webp image filename (e.g., "20.webp")
export const getGameImageFilename = (game: any): string => {
    if (!game) return "";
    let raw = game.game_image || game.image || "";
    if (!raw && game.game_image_url) {
        try {
            const parts = String(game.game_image_url).split("/");
            raw = parts[parts.length - 1] || "";
        } catch {
            raw = "";
        }
    }
    if (!raw) {
        const id = game.game_id || game.game_gameboost_id || game.report_game_id;
        if (id) {
            const baseId = String(id).split("_")[0];
            raw = `${baseId}.webp`;
        }
    }
    if (raw.includes("/")) {
        raw = raw.split("/").pop() || "";
    }
    if (raw.includes("?")) {
        raw = raw.split("?")[0];
    }
    if (raw && !raw.includes(".")) {
        raw = `${raw}.webp`;
    }
    return raw;
};

// Format: http://jazzgplapi.gamenow.com.pk/uploads/webp/suggested_games/20.webp
export const getSuggestedGameImageUrl = (game: any): string => {
    const filename = getGameImageFilename(game);
    if (filename) {
        return `http://jazzgplapi.gamenow.com.pk/uploads/webp/suggested_games/${filename}`;
    }
    return "/assets/images/placeholder.png";
};

export const getPlayStoreCardGameImageUrl = (game: any): string => {
    const filename = getGameImageFilename(game);
    if (filename) {
        return `http://jazzgplapi.gamenow.com.pk/uploads/webp/games/${filename}`;
    }
    return "/assets/images/placeholder.png";
};

// Format: http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/20.webp
export const getLandscapeGameImageUrl = (game: any): string => {
    const filename = getGameImageFilename(game);
    if (filename) {
        return `http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/${filename}`;
    }
    return "/assets/images/placeholder.png";
};

// Fallback image helper to resolve various backend game image paths
export const getGameImageUrl = (game: any, preferLandscape = false): string => {
    if (preferLandscape) {
        return getLandscapeGameImageUrl(game);
    }
    return getSuggestedGameImageUrl(game);
};

// Static Promoted Game Fallback
const STATIC_PROMOTED_GAME = {
    game_id: "28",
    game_gameboost_id: "28",
    game_name: "Swing Robber",
    game_category_id: "2",
    game_category_type: "Single Player",
    game_level_from: "0",
    game_level_to: "0",
    game_image: "28.webp",
    game_play_link: null,
    game_promoted_to_home: "0",
    game_high_score: "1",
    game_width: "0",
    game_height: "0",
    game_screen: "1",
    private_tournament: "1",
    quick_tournament: null,
    isSuggested: "1",
    isTop: "0",
    isPublished: "1",
    isTarget: null,
    isBattle: "0",
    game_description: "Swing Robber is an HTML5 2D Game. Touch to increase the rope and then the second touch to swing and go to the next platform.",
    game_requirements: "",
    game_help: "Collect dollar bags to make a good score.",
    game_tip: "",
    category_id: "2",
    category_name: "Adventure",
    category_slug: "adventure",
    category_icon: "fa fa-route",
    category_status: "1",
    game_image_url: "https://jazzgplapi.gamenow.com.pk/uploads/webp/games/28.webp"
};

// ─── Sub-Components ────────────────────────────────────────────────────────────

// 1b. Hero Spotlight Slide V2 (Giant rank number layered BEHIND the card poster)
function PlayStoreHeroCardV2({ game, rank = 1, onPlay }: { game: any; rank?: number; onPlay: () => void }) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    // Directly display what comes from API (game_image_url)
    const imageUrl =
        game?.game_image_url ||
        (game?.game_image?.startsWith("http")
            ? game.game_image
            : (game?.game_image
                ? `http://jazzgplapi.gamenow.com.pk/uploads/webp/games/${game.game_image}`
                : getGameImageUrl(game)));

    return (
        <div
            onClick={onPlay}
            className="relative w-full cursor-pointer group transition-all active:scale-[0.98] duration-200 select-none flex items-center justify-end pl-12"
        // style={{ aspectRatio: "314 / 226" }}
        >
            {/* Giant Rank Number (Layered BEHIND the banner image with z-0) */}
            <div className="absolute -left-[0.4rem] bottom-[-4px] sm:bottom-[-15px] z-0 pointer-events-none select-none">
                <span
                    className="text-[130px] sm:text-[145px] font-black leading-none tracking-tighter font-sans select-none"
                    style={{
                        WebkitTextStroke: isDark ? "3px rgba(255, 255, 255, 0.95)" : "3px rgba(20, 20, 20, 0.9)",
                        color: "transparent"
                    }}
                >
                    {rank}
                </span>
            </div>

            <div className="relative z-10 w-[100%] h-full rounded-xl overflow-hidden shadow-xl border border-slate-200/50 dark:border-white/10 bg-[#2B2B2B]">
                <img
                    src={imageUrl}
                    alt={game?.game_name}
                    className="w-full h-full object-center group-hover:scale-105 transition-transform duration-700"
                />
            </div>
        </div>
    );
}

function PlayStoreHeroCardV3({ game, rank = 1, onPlay }: { game: any; rank?: number; onPlay: () => void }) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    // Directly display what comes from API (game_image_url)
    const imageUrl = `http://jazzgplapi.gamenow.com.pk/uploads/3Dwebp/character/${game.game_image}`

    return (
        <div
            onClick={onPlay}
            className="relative w-full cursor-pointer group transition-all active:scale-[0.98] duration-200 select-none flex items-center justify-end pl-12"
        // style={{ aspectRatio: "314 / 226" }}
        >
            {/* Giant Rank Number (Layered BEHIND the banner image with z-0) */}
            <div className="absolute -left-[0.4rem] bottom-[0px] sm:bottom-[-15px] z-0 pointer-events-none select-none">
                <span
                    className="text-[130px] sm:text-[145px] font-black leading-none tracking-tighter font-sans select-none"
                    style={{
                        WebkitTextStroke: isDark ? "3px rgba(255, 255, 255, 0.95)" : "3px rgba(20, 20, 20, 0.9)",
                        color: "transparent"
                    }}
                >
                    {rank}
                </span>
            </div>

            <div className="relative z-10 w-[100%] h-full rounded-xl overflow-hidden">
                <img
                    src={imageUrl}
                    alt={game?.game_name}
                    className="w-full h-full object-center group-hover:scale-105 transition-transform duration-700"
                />
            </div>
        </div>
    );
}

function PlayStoreHeroCardV4({ game, rank = 1, onPlay }: { game: any; rank?: number; onPlay: () => void }) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    // Directly display what comes from API (game_image_url)
    const imageUrl = `http://jazzgplapi.gamenow.com.pk/uploads/3Dwebp/suggested_games/${game.game_image}`

    return (
        <div
            onClick={onPlay}
            className="relative w-full cursor-pointer group transition-all active:scale-[0.98] duration-200 select-none flex items-center justify-end pl-12"
        // style={{ aspectRatio: "314 / 226" }}
        >
            {/* Giant Rank Number (Layered BEHIND the banner image with z-0) */}
            <div className="absolute -left-[0.4rem] bottom-[0px] sm:bottom-[-15px] z-0 pointer-events-none select-none">
                <span
                    className="text-[130px] sm:text-[145px] font-black leading-none tracking-tighter font-sans select-none"
                    style={{
                        WebkitTextStroke: isDark ? "3px rgba(255, 255, 255, 0.95)" : "3px rgba(20, 20, 20, 0.9)",
                        color: "transparent"
                    }}
                >
                    {rank}
                </span>
            </div>

            <div className="relative z-10 w-[100%] h-full rounded-xl overflow-hidden">
                <img
                    src={imageUrl}
                    alt={game?.game_name}
                    className="w-full h-full object-center group-hover:scale-105 transition-transform duration-700"
                />
            </div>
        </div>
    );
}

function PlayStoreHero({ game, onPlay }: { game: any; onPlay: () => void }) {
    const rating = getMockRating(game?.game_id || 1);
    return (
        <div
            onClick={onPlay}
            className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden cursor-pointer shadow-md group transition-all active:scale-[0.98] duration-200"
        >
            <img
                src={getLandscapeGameImageUrl(game)}
                alt={game?.game_name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />

        </div>
    );
}

// 2. Play Store App Card (Rounded 1:1 Icon - Theme Aware)
function PlayStoreAppCard({ game, onPlay }: { game: any; onPlay: () => void }) {
    const rating = getMockRating(game?.game_id || 1);
    const size = getMockSize(game?.game_id || 1);
    return (
        <div
            onClick={onPlay}
            className="w-[130px] flex flex-col cursor-pointer transition-transform active:scale-95 duration-150 shrink-0"
        >
            <div className=" rounded-[22px] overflow-hidden relative shadow-sm border border-border bg-card">
                <img
                    src={getPlayStoreCardGameImageUrl(game)}
                    alt={game?.game_name}
                    className="w-full h-full object-cover"
                />
            </div>
        </div>
    );
}

// 3. Promoted Promo Card (Large landscape banner with footer details - Theme Aware)
function PlayStorePromotedBanner({ game, onPlay }: { game: any; onPlay: () => void }) {
    const activeGame = game || STATIC_PROMOTED_GAME;
    return (
        <>
            <style>{`
                @keyframes pulse-yellow-glow {
                    0%, 100% {
                        box-shadow: 0 0 10px 1px rgba(255, 202, 32, 0.4);
                        border-color: rgba(255, 202, 32, 0.45);
                    }
                    50% {
                        box-shadow: 0 0 24px 4px rgba(255, 202, 32, 0.85);
                        border-color: rgba(255, 202, 32, 0.85);
                    }
                }
                @keyframes shimmer-sweep {
                    0% {
                        transform: translateX(-200%) skewX(-25deg);
                    }
                    35%, 100% {
                        transform: translateX(200%) skewX(-25deg);
                    }
                }
                .animate-yellow-glow {
                    animation: pulse-yellow-glow 2.2s infinite ease-in-out;
                }
                .shimmer-effect::after {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 50%;
                    height: 100%;
                    background: linear-gradient(
                        90deg,
                        transparent,
                        rgba(255, 236, 172, 0.2) 20%,
                        rgba(255, 255, 255, 0.7) 60%,
                        transparent
                    );
                    animation: shimmer-sweep 5.2s infinite ease-in-out;
                }
            `}</style>
            <div
                onClick={onPlay}
                className="my-3 overflow-hidden rounded-2xl border-2 border-brand-yellow-100/50 bg-card shadow-sm dark:shadow-md hover:shadow-md dark:hover:shadow-lg transition-all cursor-pointer relative aspect-[16/9] group animate-yellow-glow shimmer-effect"
            >
                <img
                    src={getLandscapeGameImageUrl(activeGame)}
                    alt={activeGame?.game_name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                />
            </div>
        </>
    );
}



// 6. Play Store 3-Game Vertical Column Item (Management Simulators layout - Theme Aware)
function PlayStoreColumnItem({ game, onPlay }: { game: any; onPlay: () => void }) {
    return (
        <div
            onClick={onPlay}
            className="w-full rounded-2xl overflow-hidden cursor-pointer border border-border bg-card shadow-sm hover:scale-[1.03] active:scale-95 transition-all select-none"
        >
            <img
                src={getSuggestedGameImageUrl(game)}
                alt={game?.game_name || ""}
                className="w-full h-full object-cover"
            />
        </div>
    );
}

// 7. Play Store Landscape App Card (Run, jump, run! layout - Theme Aware)
function PlayStoreLandscapeCard({ game, onPlay }: { game: any; onPlay: () => void }) {
    const rating = getMockRating(game?.game_id || 1);
    const size = getMockSize(game?.game_id || 1);
    return (
        <div
            onClick={onPlay}
            className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden cursor-pointer shadow-md group transition-all active:scale-[0.98] duration-200"
        >
            <img
                src={getLandscapeGameImageUrl(game)}
                alt={game?.game_name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
        </div>
    );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function GamesPageNewTesting() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const scrollToCategory = location.state?.scrollToCategory;
    const { t } = useLanguage();
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";
    const { data: jazzHomeData } = useAppSelector((state) => (state as any).jazzHome || {});
    const { profileInfo } = useAppSelector((state) => state.jazzProfile);
    const userInfo = (profileInfo as any)?.userInfo || (jazzHomeData as any)?.userInfo;
    const dValidTill = (jazzHomeData as any)?.dValidTill;
    const subUIState = useMemo(
        () => getSubscriptionUIState(userInfo, dValidTill),
        [userInfo, dValidTill]
    );

    const avatar = resolveUserAvatar(profileInfo, jazzHomeData);

    const [categories, setCategories] = useState<any[]>([]);
    const [randomGamesData, setRandomGamesData] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedGame, setSelectedGame] = useState<any | null>(null);
    const [playURL, setPlayURL] = useState("");
    const [gamePlayData, setGamePlayData] = useState<any | null>(null);
    const [showNotSubscribed, setShowNotSubscribed] = useState(false);
    const [showLowBalance, setShowLowBalance] = useState(false);

    // States
    const [chartFilter, setChartFilter] = useState<"top_free" | "trending">("top_free");
    const [selectedCategoryDetail, setSelectedCategoryDetail] = useState<any | null>(null);

    // Load API Data
    useEffect(() => {
        const loadSafe = async () => {
            setLoading(true);
            try {
                const [catRes, randRes] = await Promise.all([
                    getJazzGamesPageCategories(),
                    getJazzRandomGames(),
                ]);

                // 1. Categories and gamesList
                const catList =
                    catRes?.data?.categories ||
                    catRes?.categories ||
                    catRes?.data?.categoriesList ||
                    catRes?.categoriesList ||
                    (Array.isArray(catRes?.data) ? catRes.data : []) ||
                    (Array.isArray(catRes) ? catRes : []);

                if (Array.isArray(catList) && catList.length > 0) {
                    setCategories(catList);
                }

                // 2. Trending & Last Played
                const trendingData = randRes?.data || randRes;
                if (trendingData) {
                    setRandomGamesData(trendingData);
                }
            } catch (e) {
                console.error("Error loading games:", e);
            } finally {
                setLoading(false);
            }
        };
        loadSafe();
    }, []);

    // Handle query parameter scroll logic
    useEffect(() => {
        if (!loading && categories.length > 0 && scrollToCategory) {
            const matchedCat = categories.find((cat: any) => {
                const name = (cat.category_name || cat.category_slug || "").toLowerCase();
                const target = scrollToCategory.toLowerCase();
                if (target === "racing" && name.includes("racing")) return true;
                if (target === "shooter" && name.includes("action")) return true;
                if (target === "moba" && name.includes("action")) return true;
                return name.includes(target) || target.includes(name);
            });

            if (matchedCat) {
                setSelectedCategoryDetail(matchedCat);
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        }
    }, [loading, categories, scrollToCategory]);

    // Extract all games from categories[].gamesList (or games)
    const allGames = useMemo(() => {
        const list: any[] = [];
        const ids = new Set<string | number>();

        // Add category games
        categories.forEach((cat) => {
            const gList = cat.gamesList || cat.games || [];
            gList.forEach((game: any) => {
                const gId = game?.game_id || game?.report_game_id;
                if (gId && !ids.has(gId)) {
                    ids.add(gId);
                    list.push({ ...game, game_id: gId, category_name: cat.category_name });
                }
            });
        });

        // Also add any games present in randomGamesData if categories had few/none
        const extraTrending = randomGamesData?.trendingGamesList || randomGamesData?.usergamesList || [];
        extraTrending.forEach((game: any) => {
            const gId = game?.game_id || game?.report_game_id;
            if (gId && !ids.has(gId)) {
                ids.add(gId);
                list.push({ ...game, game_id: gId, category_name: "Trending" });
            }
        });

        // Ensure sufficient games for rich play-store layout cycles
        if (list.length > 0 && list.length < 100) {
            const baseList = [...list];
            let copyIdx = 0;
            while (list.length < 100) {
                const baseGame = baseList[copyIdx % baseList.length];
                list.push({
                    ...baseGame,
                    game_id: `${baseGame.game_id}_copy_${list.length}`,
                });
                copyIdx++;
            }
        }

        return list;
    }, [categories, randomGamesData]);

    // 1. Trending Games from trendingGamesList
    const trendingGames = useMemo(() => {
        const list = randomGamesData?.trendingGamesList || randomGamesData?.usergamesList || [];
        if (list.length > 0) return list;
        return allGames.slice(0, 7);
    }, [randomGamesData, allGames]);

    // 2. Last Played Games from lastPlayedGamesList
    const lastPlayedGames = useMemo(() => {
        const list = randomGamesData?.lastPlayedGamesList || randomGamesData?.lastPlayedGames || [];
        if (list.length > 0) return list;
        return allGames.slice(7, 12);
    }, [randomGamesData, allGames]);

    // 3. Play All Games from all categories
    const playAllGames = useMemo(() => {
        return allGames;
    }, [allGames]);

    const cycles = useMemo(() => {
        const list = [...playAllGames];
        const result: any[] = [];
        let cycleIndex = 0;
        let bannerCount = 0;

        while (list.length > 0 && cycleIndex < 10) {
            // 1. PlayStoreAppCard (up to 8 games)
            const appCards = list.splice(0, Math.min(8, list.length));

            // 2. PlayStoreColumnItem (multiples of 3, up to 9, or remainder at end)
            let columnItems: any[] = [];
            if (list.length > 0) {
                const desired = Math.min(9, list.length);
                const count = desired >= 3 ? desired - (desired % 3) : desired;
                columnItems = list.splice(0, count);
            }

            // 3. PlayStoreLandscapeCard (up to 5 games)
            let landscapeCards: any[] = [];
            if (list.length > 0) {
                landscapeCards = list.splice(0, Math.min(5, list.length));
            }

            // 4. PlayStorePromotedBanner
            let bannerGame: any = null;
            if (bannerCount < 4) {
                bannerGame = list.length > 0 ? list.shift() : STATIC_PROMOTED_GAME;
                bannerCount++;
            }

            if (appCards.length > 0 || columnItems.length > 0 || landscapeCards.length > 0) {
                result.push({
                    id: cycleIndex,
                    appCards,
                    columnItems,
                    landscapeCards,
                    bannerGame,
                });
            }
            cycleIndex++;
        }
        return result;
    }, [playAllGames]);

    // Game Launch Trigger via playJazzGameThunk
    const handleGameLaunch = useCallback(
        async (game: any) => {
            if (!game) return;
            const rawGameId = String(
                game.game_id || game.game_gameboost_id || game.report_game_id || ""
            ).split("_")[0];
            if (!rawGameId) return;

            try {
                setLoading(true);
                const res = await dispatch(playJazzGameThunk(rawGameId)).unwrap();
                if (res?.status === "success" || res?.status === true || res?.data) {
                    const data = res?.data || res;
                    setGamePlayData(data);

                    const playerProfileId =
                        data?.playerProfileId ||
                        data?.player_profile_id ||
                        userInfo?.user_skillpod_player_id ||
                        userInfo?.user_id ||
                        sessionStorage.getItem("userId") ||
                        "test-player";

                    const gameboostId =
                        data?.gameInfo?.game_gameboost_id ||
                        game?.game_gameboost_id ||
                        rawGameId;

                    const resolvedUrl =
                        data?.game_play_link ||
                        data?.play_link ||
                        `https://games.igpl.pro/xml-api/play-game?partnercode=test-001&playerid=${playerProfileId}&gameid=${gameboostId}`;

                    setPlayURL(resolvedUrl);
                    setSelectedGame(game);
                }
            } catch (e) {
                console.error("Error launching game:", e);
            } finally {
                setLoading(false);
            }
        },
        [dispatch, userInfo]
    );

    return (
        <>
            {/* Theme Aware Viewport Container with Soft Light Gradient and Glassmorphism blobs */}
            <div
                className="theme-page-gradient w-full max-w-[480px] mx-auto min-h-screen pb-8 border-x shadow-xl dark:shadow-2xl relative flex flex-col transition-colors duration-300 overflow-hidden"
                style={{ borderColor: "var(--page-shell-border)" }}
            >
                {/* Ambient background glow effects for light theme glassmorphism layout (hidden in dark mode) */}
                <div className="absolute top-[15%] -left-20 w-72 h-72 bg-brand-yellow-100/10 rounded-full blur-[90px] pointer-events-none z-0 dark:hidden" />
                <div className="absolute bottom-[25%] -right-20 w-72 h-72 bg-brand-gold-100/10 rounded-full blur-[90px] pointer-events-none z-0 dark:hidden" />

                {/* ── Premium Glassmorphic Header Card ── */}
                <div className="relative z-[99]">
                    <div className="theme-header relative overflow-hidden p-3 pr-1 flex items-center justify-between gap-3 transition-all duration-300">
                        <div className="w-full flex justify-between items-center gap-5">
                            <div>
                                <button
                                    onClick={() => navigate(-1)}
                                    className="theme-header-btn w-12 h-12 rounded-xl flex items-center justify-center shadow-md active:scale-95 transition-all pointer-events-auto cursor-pointer shrink-0"
                                    title="Back"
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="flex-1 text-center">
                                <h1 className="theme-header-title text-base font-semibold leading-tight">
                                    Play Games
                                </h1>
                                <p className="theme-header-subtitle text-sm sm:text-xs font-semibold mt-1 leading-none">
                                    Explore our collection of games
                                </p>
                            </div>
                            {/* Right side: Modern Profile Avatar Container */}
                            <div
                                onClick={() => navigate("/settingsStatic")}
                                className="w-16 h-16 -my-2 flex-shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition-all hover:scale-105"
                            >
                                <img
                                    src={`/assets/users/${avatar}`}
                                    className="w-full h-full object-contain"
                                    alt="Avatar"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = "/assets/users/9.png";
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ─── MAIN CONTENT RENDERING ─── */}
                <div className="pt-1 flex-1">
                    <AnimatePresence mode="wait">

                        (
                        /* Single Unified Scroll Feed (Theme Aware) with headers and repeating cycles */
                        <motion.div
                            key="unified_feed"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="space-y-4 pb-6 text-start"
                        >
                            {/* 1. Top Trending Section */}
                            {/* {trendingGames.length > 0 && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between px-4 mt-2 mb-1">
                                        <div className="flex items-center gap-3">
                                            <span className="theme-section-icon flex items-center justify-center p-2 rounded-xl shadow-[0_0_15px_rgba(255,202,32,0.25)]">
                                                <TrendingUp className="w-4 h-4 fill-current shrink-0 animate-pulse" />
                                            </span>
                                            <div className="flex flex-col text-start">
                                                <h2 className="text-base font-bold italic pr-2 inline-block bg-gradient-to-r from-[#2B2B2B] to-[#191919] dark:from-[#FFCA20] dark:via-[#E6B53A] dark:to-[#DFA208] bg-clip-text text-transparent drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.15)]">
                                                    Top Trending
                                                </h2>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="pl-2 pr-2 overflow-visible">
                                        <Swiper
                                            loop={trendingGames.length > 2}
                                            slidesPerView={1.9}
                                            centeredSlides={false}
                                            spaceBetween={18}
                                            autoplay={{ delay: 3000, disableOnInteraction: false }}
                                            modules={[Autoplay]}
                                            className="overflow-visible"
                                        >
                                            {trendingGames.map((game: any, i: number) => (
                                                <SwiperSlide key={`v2_${game.game_id || game.report_game_id || i}`} className="overflow-visible">
                                                    <PlayStoreHeroCardV2
                                                        game={game}
                                                        rank={i + 1}
                                                        onPlay={() => handleGameLaunch(game)}
                                                    />
                                                </SwiperSlide>
                                            ))}
                                        </Swiper>
                                    </div>
                                </div>
                            )} */}


                            {trendingGames.length > 0 && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between px-4 mt-2 mb-1">
                                        <div className="flex items-center gap-3">
                                            <span className="theme-section-icon flex items-center justify-center p-2 rounded-xl shadow-[0_0_15px_rgba(255,202,32,0.25)]">
                                                <TrendingUp className="w-4 h-4 fill-current shrink-0 animate-pulse" />
                                            </span>
                                            <div className="flex flex-col text-start">
                                                {/* <span className="text-[8px] sm:text-[9px] font-black text-[#DFA208] tracking-[3px] uppercase leading-none mb-1">
                                                        // TRENDING NOW
                                                    </span> */}
                                                <h2 className="text-base font-bold italic pr-2 inline-block bg-gradient-to-r from-[#2B2B2B] to-[#191919] dark:from-[#FFCA20] dark:via-[#E6B53A] dark:to-[#DFA208] bg-clip-text text-transparent drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.15)]">
                                                    Top Trending
                                                </h2>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="pl-2 pr-2 overflow-visible">
                                        <Swiper
                                            loop={trendingGames.length > 2}
                                            slidesPerView={1.9}
                                            centeredSlides={false}
                                            spaceBetween={18}
                                            autoplay={{ delay: 3000, disableOnInteraction: false }}
                                            modules={[Autoplay]}
                                            className="overflow-visible"
                                        >
                                            {trendingGames.map((game: any, i: number) => (
                                                <SwiperSlide key={`v2_${game.game_id || game.report_game_id || i}`} className="overflow-visible">
                                                    <PlayStoreHeroCardV4
                                                        game={game}
                                                        rank={i + 1}
                                                        onPlay={() => handleGameLaunch(game)}
                                                    />
                                                </SwiperSlide>
                                            ))}
                                        </Swiper>
                                    </div>
                                </div>
                            )}

                            {/* 2. Last Played Section */}
                            {lastPlayedGames.length > 0 && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between px-4 mb-1">
                                        <div className="flex items-center gap-3">
                                            <span className="theme-section-icon flex items-center justify-center p-2 rounded-xl shadow-[0_0_15px_rgba(255,202,32,0.25)]">
                                                <Clock className="w-4 h-4  shrink-0" />
                                            </span>
                                            <div className="flex flex-col text-start">
                                                {/* <span className="text-[8px] sm:text-[9px] font-black text-[#DFA208] tracking-[3px] uppercase leading-none mb-1">
                                                        // RESUME PLAY
                                                    </span> */}
                                                <h2 className="text-base font-bold italic pr-2 inline-block bg-gradient-to-r from-[#2B2B2B] to-[#191919] dark:from-[#FFCA20] dark:via-[#E6B53A] dark:to-[#DFA208] bg-clip-text text-transparent drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.15)]">
                                                    Last Played
                                                </h2>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-2">
                                        <Swiper
                                            loop={lastPlayedGames.length > 2}
                                            slidesPerView={1.3}
                                            centeredSlides={true}
                                            spaceBetween={12}
                                            autoplay={{ delay: 4000, disableOnInteraction: false }}
                                            modules={[Autoplay]}
                                        >
                                            {lastPlayedGames.map((game: any, i: number) => (
                                                <SwiperSlide key={`hero_${game.game_id || game.report_game_id || i}`}>
                                                    <PlayStoreHero
                                                        game={game}
                                                        onPlay={() => handleGameLaunch(game)}
                                                    />
                                                </SwiperSlide>
                                            ))}
                                        </Swiper>
                                    </div>
                                </div>
                            )}

                            {/* 3. Play All Section Header */}
                            {playAllGames.length > 0 && (
                                <div className="flex items-center justify-between px-4 mb-1">
                                    <div className="flex items-center gap-3">
                                        <span className="theme-section-icon flex items-center justify-center p-2 rounded-xl shadow-[0_0_15px_rgba(255,202,32,0.25)]">
                                            <Gamepad2 className="w-4 h-4 shrink-0" />
                                        </span>
                                        <div className="flex flex-col text-start">
                                            {/* <span className="text-[8px] sm:text-[9px] font-black text-[#DFA208] tracking-[3px] uppercase leading-none mb-1">
                                                    // ARCADE CATALOG
                                                </span> */}
                                            <h2 className="text-base font-bold italic pr-2 inline-block bg-gradient-to-r from-[#2B2B2B] to-[#191919] dark:from-[#FFCA20] dark:via-[#E6B53A] dark:to-[#DFA208] bg-clip-text text-transparent drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.15)]">
                                                Play All
                                            </h2>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Repeating Cycles */}
                            {cycles.map((cycle, cIdx) => (
                                <div key={`cycle_${cycle.id || cIdx}`} className="space-y-6">
                                    {/* PlayStoreAppCard (8 games) - Animate Slide Infinitely */}
                                    {cycle.appCards?.length > 0 && (
                                        <div className="overflow-hidden w-full px-4 pb-1 flex">
                                            <motion.div
                                                className="flex gap-3 shrink-0"
                                                animate={{ x: ["0%", "-50%"] }}
                                                transition={{
                                                    ease: "linear",
                                                    duration: 20,
                                                    repeat: Infinity,
                                                }}
                                                style={{
                                                    width: "max-content",
                                                    willChange: "transform"
                                                }}
                                            >
                                                {cycle.appCards.concat(cycle.appCards).map((g: any, i: number) => (
                                                    <PlayStoreAppCard
                                                        key={`appcard_${g.game_id || i}-${i}`}
                                                        game={g}
                                                        onPlay={() => handleGameLaunch(g)}
                                                    />
                                                ))}
                                            </motion.div>
                                        </div>
                                    )}

                                    {/* PlayStoreColumnItem (9, 18, 36... games) */}
                                    {cycle.columnItems?.length > 0 && (
                                        <div className="grid grid-cols-3 gap-2 px-2 w-full">
                                            {cycle.columnItems.map((g: any, i: number) => (
                                                <PlayStoreColumnItem
                                                    key={`col_${g.game_id || i}`}
                                                    game={g}
                                                    onPlay={() => handleGameLaunch(g)}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {/* PlayStoreLandscapeCard (5 games) */}
                                    {cycle.landscapeCards?.length > 0 && (
                                        <div className="w-full">
                                            <Swiper
                                                loop={cycle.landscapeCards.length > 2}
                                                slidesPerView={1.5}
                                                spaceBetween={12}
                                                // slidesOffsetBefore={16}
                                                // slidesOffsetAfter={16}
                                                centeredSlides={true}
                                                autoplay={{ delay: 4000, disableOnInteraction: false }}
                                                modules={[Autoplay]}
                                                className="w-full"
                                            >
                                                {cycle.landscapeCards.map((g: any, i: number) => (
                                                    <SwiperSlide key={`land_${g.game_id || i}`}>
                                                        <PlayStoreLandscapeCard
                                                            game={g}
                                                            onPlay={() => handleGameLaunch(g)}
                                                        />
                                                    </SwiperSlide>
                                                ))}
                                            </Swiper>
                                        </div>
                                    )}

                                    {/* PlayStorePromotedBanner */}
                                    {cycle.bannerGame && (
                                        <div className="px-2">
                                            <PlayStorePromotedBanner
                                                game={cycle.bannerGame}
                                                onPlay={() => handleGameLaunch(cycle.bannerGame)}
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </motion.div>
                        )

                    </AnimatePresence>
                </div>

            </div>

            <BottomNavBarNew />

            {/* Game Play Frame Overlay */}
            {selectedGame && (
                <GameViewerNew
                    fromGame={true}
                    url={playURL}
                    name={selectedGame?.game_name || gamePlayData?.gameInfo?.game_name || "Game"}
                    orientation={selectedGame?.game_screen === "1" ? "Portrait" : "Landscape"}
                    game={gamePlayData}
                    onClose={() => {
                        setSelectedGame(null);
                        setPlayURL("");
                        setGamePlayData(null);
                    }}
                />
            )}

            {loading && <WaitLoader isOverlay />}

            {/* Subscription Requirement Popup */}
            <PopupBannerUnsubscribe
                isShow={showNotSubscribed}
                onClose={() => setShowNotSubscribed(false)}
                onConfirm={() => setShowNotSubscribed(false)}
                confirmText={t?.subscribeNow || "Subscribe"}
                data={{
                    title: t?.notSubscribedTitle || "Subscription Required!",
                    description: t?.notSubscribedDesc || "Please subscribe with a Daily or Weekly plan.",
                    image: true,
                    autoCloseTimer: 0,
                }}
            />

            {/* Low Balance Popup */}
            <LowBalancePopup
                visible={showLowBalance}
                onClose={() => setShowLowBalance(false)}
                avatarUrl={userInfo?.user_image}
            />
        </>
    );
}