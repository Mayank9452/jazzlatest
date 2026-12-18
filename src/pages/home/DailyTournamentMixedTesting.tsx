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

interface DailyTournament {
    dailyTournaments: any;
}

const STATIC_DAILY_TOURNAMENTS = [
    {
        tournament_id: "Number Snake",
        tournament_name: "Number Snake",
        tournament_game_image: "/assets/images/Number Snake/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Leaves Boy",
        tournament_name: "Leaves Boy",
        tournament_game_image: "/assets/images/Leaves Boy/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Firends Cricket",
        tournament_name: "Friends Cricket",
        tournament_game_image: "/assets/images/Friends Cricket/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Cube Dash",
        tournament_name: "Cube Dash",
        tournament_game_image: "/assets/images/Cube Dash/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Leap and Jump",
        tournament_name: "Leap and Jump",
        tournament_game_image: "/assets/images/Leap and Jump/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Dunk Ball",
        tournament_name: "Dunk Ball",
        tournament_game_image: "/assets/images/Dunk Ball/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Tropical Slasher",
        tournament_name: "Tropical Slasher",
        tournament_game_image: "/assets/images/Tropical Slasher/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "TurnOn",
        tournament_name: "TurnOn",
        tournament_game_image: "/assets/images/TurnOn/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Halloween Bubble",
        tournament_name: "Halloween Bubble",
        tournament_game_image: "/assets/images/Halloween Bubble/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "2Cars Adventure",
        tournament_name: "2Cars Adventure",
        tournament_game_image: "/assets/images/2Cars Adventures/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Tiny Defender",
        tournament_name: "Tiny Defender",
        tournament_game_image: "/assets/images/Tiny Defender/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Swing Robber",
        tournament_name: "Swing Robber",
        tournament_game_image: "/assets/images/Swing Robber/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Chase Racing",
        tournament_name: "Chase Racing",
        tournament_game_image: "/assets/images/Chase Racing/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Box Tower",
        tournament_name: "Box Tower",
        tournament_game_image: "/assets/images/Box Tower/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Barbarian",
        tournament_name: "Barbarian",
        tournament_game_image: "/assets/images/Barbarian/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Samurai Panda",
        tournament_name: "Samurai Panda",
        tournament_game_image: "/assets/images/Samurai Panda/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Traffic",
        tournament_name: "Traffic",
        tournament_game_image: "/assets/images/Traffic/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "KnifeNinja",
        tournament_name: "KnifeNinja",
        tournament_game_image: "/assets/images/KnifeNinja/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "NinjaDragon",
        tournament_name: "NinjaDragon",
        tournament_game_image: "/assets/images/NinjaDragon/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Jago",
        tournament_name: "Jago",
        tournament_game_image: "/assets/images/Jago/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Gogi Adventure",
        tournament_name: "Gogi Adventure",
        tournament_game_image: "/assets/images/Gogi Adventure/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "2 cars",
        tournament_name: "2 cars",
        tournament_game_image: "/assets/images/2cars/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "2 cars",
        tournament_name: "2 cars",
        tournament_game_image: "/assets/images/2cars/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Air Warfare",
        tournament_name: "Air Warfare",
        tournament_game_image: "/assets/images/Air Warfare/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "SnakeColorBreak",
        tournament_name: "SnakeColorBreak",
        tournament_game_image: "/assets/images/SnakeColorBreak/285-380.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "5 fruit",
        tournament_name: "5 fruit",
        tournament_game_image: "/assets/images/5fruit/285-380-1.png",
        tournament_end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "10,000",
        reward_type: 0
    },
    {
        tournament_id: "Color Up",
        tournament_name: "Color Up",
        tournament_game_image: "/assets/images/Color Up/285-380.png",
        tournament_end: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "100,000",
        reward_type: 1
    },
    {
        tournament_id: "Pistol Bottles",
        tournament_name: "Pistol Bottles",
        tournament_game_image: "/assets/images/Pistol Bottles/285-380.png",
        tournament_end: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "100,000",
        reward_type: 2
    },
    {
        tournament_id: "Smart Surfer",
        tournament_name: "Smart Surfer",
        tournament_game_image: "/assets/images/smartsurfer/285-380.webp",
        tournament_end: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "100,000",
        reward_type: 0
    },
    {
        tournament_id: "alien-galaxy-war",
        tournament_name: "Alien Galaxy War",
        tournament_game_image: "/assets/images/aliengalaxywar/Alien Galaxy.png",
        tournament_end: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        fee_prize_1: "100,000",
        reward_type: 1
    },

];

const getGameImage = (game: any) => {
    const rawImage = game?.tournament_game_image || game?.game_image;
    if (rawImage) {
        const cleaned = String(rawImage).replace(/\\/g, "");
        if (cleaned.startsWith("http://") || cleaned.startsWith("https://") || cleaned.startsWith("/")) {
            return cleaned;
        }
        return `http://jazzgplapi.gamenow.com.pk/uploads/webp/suggested_games/${cleaned}`;
    }
    return "/assets/images/knideNinja-portrait.png";
};

interface DailyTournamentProps {
    dailyTournaments?: any[];
    onTournamentClick?: (tournament: any, extraState?: any) => void;
}

const DailyTournamentMixedTesting: React.FC<DailyTournamentProps> = ({
    dailyTournaments,
    onTournamentClick,
}) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const displayTournaments = (dailyTournaments && dailyTournaments.length > 0)
        ? dailyTournaments
        : STATIC_DAILY_TOURNAMENTS;

    const [countdowns, setCountdowns] = useState<Record<string, string>>({});

    const handleGameClick = (game: any) => {
        const tournamentId = game?.tournament_id || game?.id;
        const bannerImg = getGameImage(game);
        const title = game?.tournament_name || game?.name;
        if (onTournamentClick) {
            onTournamentClick(game, {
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

    useEffect(() => {
        const timer = setInterval(() => {
            const updated: Record<string, string> = {};
            displayTournaments?.forEach((t: any) => {
                updated[t.tournament_id] = calculateCountdown(t.tournament_end);
            });
            setCountdowns(updated);
        }, 1000);
        return () => clearInterval(timer);
    }, [displayTournaments]);

    return (
        <>
            {displayTournaments && displayTournaments?.length > 0 && (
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
                            {displayTournaments?.map((game: any, index: any) => {
                                const reward = getTournamentPrizePoolInfo(game);
                                return (
                                    <SwiperSlide
                                        key={game?.tournament_id || index}
                                        className="overflow-visible cursor-pointer group relative"
                                        onClick={() => handleGameClick(game)}
                                    >
                                        <div
                                            className="w-full flex flex-col overflow-visible rounded-2xl transition-all duration-200 active:scale-[0.98] relative z-10"
                                        >
                                            {/* Game Image Banner */}
                                            <div className="relative w-full aspect-[285/380] rounded-xl overflow-hidden shadow-sm">
                                                <img
                                                    src={getGameImage(game)}
                                                    loading="eager"
                                                    decoding="async"
                                                    className="w-full h-full block object-cover transition-transform duration-500 group-hover:scale-105"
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
                                                <div className="theme-pill-badge flex items-center gap-1 px-2 py-0.5 rounded-full text-xs sm:text-[9px] font-semibold tracking-tight shadow-sm whitespace-nowrap">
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
                                                    <span className="tracking-[0.1px] font-bold truncate">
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

export default DailyTournamentMixedTesting;
