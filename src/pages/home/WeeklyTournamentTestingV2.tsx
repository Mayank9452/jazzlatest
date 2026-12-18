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

const THREE_TOURNAMENT_BANNERS = [
    {
        id: "Number Snake",
        image: "/assets/images/Number Snake/285-380-2.png",
        name: "Number Snake",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Leaves Boy",
        image: "/assets/images/Leaves Boy/285-380-2.png",
        name: "Leaves Boy",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Friends Cricket",
        image: "/assets/images/Friends Cricket/285-380-2.png",
        name: "Leap and Jump",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Cube Dash",
        image: "/assets/images/Cube Dash/285-380-2.png",
        name: "Leap and Jump",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Leap and Jump",
        image: "/assets/images/Leap and Jump/285-380-2.png",
        name: "Leap and Jump",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Dunk Ball",
        image: "/assets/images/Dunk Ball/285-380-2.png",
        name: "TurnOn",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Tropical Slasher",
        image: "/assets/images/Tropical Slasher/285-380-2.png",
        name: "Tropical Slasher",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "TurnOn",
        image: "/assets/images/TurnOn/285-380-2.png",
        name: "TurnOn",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Halloween Bubble",
        image: "/assets/images/Halloween Bubble/285-380-2.png",
        name: "Halloween Bubble",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "2Cars Adventure",
        image: "/assets/images/2Cars Adventures/285-380-2.png",
        name: "2Cars Adventure",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Tiny Defender",
        image: "/assets/images/Tiny Defender/285-380-2.png",
        name: "Tiny Defender",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Swing Robber",
        image: "/assets/images/Swing Robber/285-380-2.png",
        name: "Swing Robber",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Chase Racing",
        image: "/assets/images/Chase Racing/285-380-2.png",
        name: "Chase Racing",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Box Tower",
        image: "/assets/images/Box Tower/285-380-2.png",
        name: "Box Tower",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Barbarian",
        image: "/assets/images/Barbarian/285-380-2.png",
        name: "Barbarian",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Samurai Panda",
        image: "/assets/images/Samurai Panda/285-380-2.png",
        name: "Samurai Panda",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Traffic",
        image: "/assets/images/Traffic/285-380-2.png",
        name: "Traffic",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "KnifeNinja",
        image: "/assets/images/KnifeNinja/285-380-2.png",
        name: "KnifeNinja",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "NinjaDragon",
        image: "/assets/images/NinjaDragon/285-380-2.png",
        name: "NinjaDragon",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Jago",
        image: "/assets/images/Jago/285-380-2.png",
        name: "Jago",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Gogi Adventure",
        image: "/assets/images/Gogi Adventure/285-380-2.png",
        name: "Gogi Adventure",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "2-cars",
        image: "/assets/images/2cars/285-380-2.png",
        name: "2 cars",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "Air Warfare",
        image: "/assets/images/Air Warfare/285-380-2.png",
        name: "Knife Ninja",
        rewardType: 0,
        prize: "10,000",
    },

    {
        id: "SnakeColorBreak",
        image: "/assets/images/SnakeColorBreak/285-380-2.png",
        name: "Knife Ninja",
        rewardType: 0,
        prize: "10,000",
    },

    {
        id: "knife-ninja",
        image: "/assets/images/knideNinja-portrait.png",
        name: "Knife Ninja",
        rewardType: 0,
        prize: "10,000",
    },
    {
        id: "target-challenge",
        image: "/assets/images/smartsurfer/285-380-element.png",
        name: "Target Challenge",
        rewardType: 1,
        prize: "100,000",
    },
    {
        id: "alien-galaxy-war",
        image: "/assets/images/character.png",
        name: "Alien Galaxy War",
        rewardType: 2,
        prize: "100,000",
    },
    {
        id: "5 Fruit",
        image: "/assets/images/5fruit/285-380-2.png",
        name: "Alien Galaxy War",
        rewardType: 2,
        prize: "100,000",
    },
    {
        id: "Color Up",
        image: "/assets/images/Color Up/285-380-2.png",
        name: "Color Up",
        rewardType: 2,
        prize: "100,000",
    },
    {
        id: "Color Up",
        image: "/assets/images/Pistol Bottles/285-380-2.png",
        name: "Color Up",
        rewardType: 2,
        prize: "100,000",
    },
];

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
        : THREE_TOURNAMENT_BANNERS.map((banner, index) => {
            const futureTime = new Date(Date.now() + (3 + index) * 24 * 60 * 60 * 1000).toISOString();
            return {
                ...banner,
                tournament_id: banner.id,
                tournament_name: banner.name,
                tournament_end: futureTime,
                fee_prize_1: banner.prize,
            };
        });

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
                                                    loading="eager"
                                                    // @ts-ignore
                                                    fetchPriority="high"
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
