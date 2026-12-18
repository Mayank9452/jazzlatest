import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import SectionLabel from "./SectionLabel";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Play, Clock } from "lucide-react";
import { useTheme } from "next-themes";
import { useAppDispatch } from "@/app/hooks";
import { fetchJazzLiveTournamentThunk } from "@/features/jazzTournament/jazzTournamentSlice";
import { getTournamentPrizePoolInfo, RewardIcon } from "@/utils/rewardUtils";

interface WeeklyTournamentProps {
    weeklyTournaments?: any[];
    dailyTournaments?: any[];
    onTournamentClick?: (tournament: any, extraState?: any) => void;
}

const getGameImage = (game: any) => {
    const rawImage = game?.tournament_game_image || game?.game_image;
    if (rawImage) {
        const cleaned = String(rawImage).replace(/\\/g, "");
        if (cleaned.startsWith("http://") || cleaned.startsWith("https://") || cleaned.startsWith("/")) {
            return cleaned;
        }
        return `http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/${cleaned}`;
    }
    if (game?.image) {
        return game.image;
    }
    return "/assets/images/knideNinja-portrait.png";
};

const WeeklyTournamentTestingV2: React.FC<WeeklyTournamentProps> = ({
    weeklyTournaments,
    dailyTournaments,
    onTournamentClick,
}) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const [countdowns, setCountdowns] = useState<Record<string, string>>({});

    const handleGameClick = (item: any) => {
        const tournamentId = item?.tournament_id || item?.id;
        const bannerImg = getGameImage(item) || item?.image;
        const title = item?.tournament_name || item?.name || item?.game_name;
        if (onTournamentClick) {
            onTournamentClick(item, {
                fromMixedTesting2: true,
                bannerImage: bannerImg,
                gameTitle: title,
            });
        } else {
            if (tournamentId) {
                dispatch(fetchJazzLiveTournamentThunk(tournamentId));
            }
            navigate("/tournamentPageStatic", {
                state: {
                    tournament_id: tournamentId,
                    fromMixedTesting2: true,
                    bannerImage: bannerImg,
                    gameTitle: title,
                },
            });
        }
    };

    const calculateCountdown = (endTime: string) => {
        const end = new Date(endTime).getTime();
        const now = Date.now();
        const diff = end - now;
        if (diff <= 0) return "00:00:00:00";

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        const pad = (num: number) => String(num).padStart(2, "0");

        return `${pad(days)}d:${pad(hours)}h:${pad(minutes)}m:${pad(seconds)}s`;
    };

    const rawList = (weeklyTournaments && weeklyTournaments.length > 0)
        ? weeklyTournaments
        : (dailyTournaments && dailyTournaments.length > 0)
            ? dailyTournaments
            : null;

    const displayTournaments = rawList && rawList.length > 0
        ? rawList.map((game: any, index: number) => ({
            ...game,
            tournament_id: game?.tournament_id || `weekly-${index}`,
            tournament_name: game?.tournament_name || game?.name || "Weekly Tournament",
            tournament_end: game?.tournament_end || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            fee_prize_1: game?.fee_prize_1 || "4000",
            image: getGameImage(game),
        }))
        : [];

    useEffect(() => {
        const timer = setInterval(() => {
            const updated: Record<string, string> = {};
            displayTournaments.forEach((t: any) => {
                updated[t.tournament_id] = calculateCountdown(t.tournament_end);
            });
            setCountdowns(updated);
        }, 1000);
        return () => clearInterval(timer);
    }, [displayTournaments]);

    return (
        <>
            {displayTournaments && displayTournaments.length > 0 && (
                <div className="rounded-2xl">
                    <div className="mb-1 px-1 text-center">
                        <Swiper
                            loop={displayTournaments.length > 2}
                            centeredSlides={false}
                            slidesPerView={2}
                            spaceBetween={15}
                            autoplay={{ delay: 3000, disableOnInteraction: false }}
                            modules={[Pagination, Navigation, Autoplay]}
                            className="tiny-slider-one flex justify-center items-center overflow-visible"
                        >
                            {displayTournaments.map((game: any, index: any) => {
                                const reward = getTournamentPrizePoolInfo(game);
                                const imageUrl = game.image;

                                return (
                                    <SwiperSlide
                                        key={game?.tournament_id || index}
                                        className="overflow-visible cursor-pointer group relative"
                                        onClick={() => handleGameClick(game)}
                                    >
                                        {/* Yellow blur glow behind the transparent/opaque banner */}
                                        <div className="absolute top-[40%] left-[50%] -translate-x-[50%] -translate-y-[50%] w-[70%] aspect-square rounded-full bg-[#FFCA20]/25 blur-[25px] pointer-events-none z-0" />

                                        <div
                                            className="w-full flex flex-col overflow-visible rounded-2xl transition-all duration-200 active:scale-[0.98] relative z-10"
                                        >
                                            {/* Game Image Banner */}
                                            <div className="relative w-full aspect-[285/380] rounded-xl shadow-sm transition-all duration-300 overflow-hidden">
                                                <img
                                                    src={imageUrl}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="w-full h-full rounded-xl block object-cover transition-transform duration-500 group-hover:scale-105"
                                                    alt={game?.tournament_name}
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = "/assets/images/knideNinja-portrait.png";
                                                    }}
                                                />
                                                {/* Floating Play Button on Bottom Right */}
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleGameClick(game);
                                                    }}
                                                    className="theme-cta-btn absolute bottom-2 right-2 z-10 w-7 h-7 rounded-full flex items-center justify-center shadow-md active:scale-90 transition-all shrink-0 pointer-events-auto"
                                                    aria-label="Play Game"
                                                >
                                                    <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                                                </button>
                                            </div>

                                            {/* Timer Row */}
                                            <div className="flex items-center justify-center gap-1 py-1 pb-0">
                                                <div className="theme-pill-badge flex items-center gap-1 px-2 py-0.5 rounded-full text-xs sm:text-[9px] font-semibold shadow-sm whitespace-nowrap">
                                                    <Clock className="h-4 w-4 shrink-0" />
                                                    {countdowns[game?.tournament_id]?.includes(":") ? (
                                                        <span className="flex items-center gap-[2px]">
                                                            {countdowns[game?.tournament_id].split(":").map((part, idx, arr) => (
                                                                <span key={idx} className="flex items-center gap-[2px]">
                                                                    <span>{part}</span>
                                                                    {idx < arr.length - 1 && <span className="opacity-40 font-normal">:</span>}
                                                                </span>
                                                            ))}
                                                        </span>
                                                    ) : (
                                                        <span>{countdowns[game?.tournament_id] || "Loading..."}</span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Reward Row */}
                                            <div className="theme-cta-btn flex justify-center items-center px-2 py-1.5 mt-1 rounded-xl overflow-hidden transition-all duration-300 shadow-[0_2px_8px_rgba(223,162,8,0.2)]">
                                                <div className={`font-semibold flex items-center gap-1 min-w-0 max-w-full ${reward.kind === "coins" ? "text-sm sm:text-xs" : "text-xs sm:text-[10px]"}`}>
                                                    <RewardIcon kind={reward.kind} className="w-5 h-5 shrink-0" />
                                                    <span className="tracking-wide font-bold truncate">
                                                        {reward.label}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                );
                            })}
                        </Swiper>
                    </div>
                </div>
            )}
        </>
    );
};

export default WeeklyTournamentTestingV2;
