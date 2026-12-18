import React, { useEffect } from "react";
import { Autoplay, EffectCoverflow } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { useNavigate } from "react-router-dom";
import { Target, Play } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import {
    fetchJazzPlayerTargetsThunk,
    fetchJazzTargetInfoThunk,
} from "@/features/jazzTarget/jazzTargetSlice";
import { getRewardDisplayInfo, RewardIcon } from "@/utils/rewardUtils";

// Import Swiper styles for coverflow
import "swiper/css";
import "swiper/css/effect-coverflow";

interface TargetGame {
    id?: string;
    game_id?: string;
    gameboost_id?: string;
    name?: string;
    image?: string;
    game_image?: string;
    target?: string;
    target_score?: string | number;
    prize?: string;
    target_reward?: string | number;
    target_reward_type?: string | number;
    rewardType?: number;
}

const getTargetGameImage = (game: TargetGame) => {
    const rawImage = game?.game_image || game?.image || "";
    if (rawImage) {
        const cleaned = String(rawImage).replace(/\\/g, "").trim();
        if (
            cleaned.startsWith("http://") ||
            cleaned.startsWith("https://") ||
            cleaned.startsWith("/")
        ) {
            return cleaned;
        }
        return `http://jazzgplapi.gamenow.com.pk/uploads/3Dwebp/suggested_games/${cleaned}`;
    }
    return "/assets/images/5fruit/285-380-1.png";
};

const STATIC_TARGET_GAMES: TargetGame[] = [
    {
        id: "1",
        name: "5 Fruit",
        image: "/assets/images/5fruit/285-380-1.png",
        target: "30000",
        prize: "100000 Coins",
    },
    {
        id: "2",
        name: "Color Up",
        image: "/assets/images/Color Up/285-380.png",
        target: "25000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "3",
        name: "Pistol Bottles",
        image: "/assets/images/Pistol Bottles/285-380.png",
        target: "45000",
        prize: "Rs 100000 Topup",
    },
    {
        id: "4",
        name: "Smart Surfer",
        image: "/assets/images/smartsurfer/285-380.webp",
        target: "35000",
        prize: "100000 Coins",
    },
    {
        id: "5",
        name: "Alien Galaxy War",
        image: "/assets/images/aliengalaxywar/Alien Galaxy.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "6",
        name: "Alien Galaxy War",
        image: "/assets/images/SnakeColorBreak/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "7",
        name: "Air Warfare",
        image: "/assets/images/Air Warfare/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "8",
        name: "2 cars",
        image: "/assets/images/2cars/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "9",
        name: "Jago",
        image: "/assets/images/Jago/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "10",
        name: "Gogi Adventure",
        image: "/assets/images/Gogi Adventure/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "11",
        name: "KnifeNinja",
        image: "/assets/images/KnifeNinja/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "12",
        name: "NinjaDragon",
        image: "/assets/images/NinjaDragon/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "13",
        name: "Traffic",
        image: "/assets/images/Traffic/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "14",
        name: "Barbarian",
        image: "/assets/images/Barbarian/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "15",
        name: "Samurai Panda",
        image: "/assets/images/Samurai Panda/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "16",
        name: "Swing Robber",
        image: "/assets/images/Swing Robber/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "17",
        name: "Chase Racing",
        image: "/assets/images/Chase Racing/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "18",
        name: "Box Tower",
        image: "/assets/images/Box Tower/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "19",
        name: "2Cars Adventures",
        image: "/assets/images/2Cars Adventures/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "20",
        name: "Tiny Defender",
        image: "/assets/images/Tiny Defender/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "21",
        name: "Tropical Slasher",
        image: "/assets/images/Tropical Slasher/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "22",
        name: "TurnOn",
        image: "/assets/images/TurnOn/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "23",
        name: "Halloween Bubble",
        image: "/assets/images/Halloween Bubble/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "24",
        name: "Leap and Jump",
        image: "/assets/images/Leap and Jump/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "25",
        name: "Dunk Ball",
        image: "/assets/images/Dunk Ball/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "26",
        name: "Cube Dash",
        image: "/assets/images/Cube Dash/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
    {
        id: "27",
        name: "Friends Cricket",
        image: "/assets/images/Friends Cricket/285-380.png",
        target: "40000",
        prize: "Rs 100000 Giftkarte",
    },
];

export const TargetChallengeZone: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { playerTargetsData, targetsStatus } = useAppSelector((state) => state.jazzTarget);

    useEffect(() => {
        if (targetsStatus === "idle") {
            dispatch(fetchJazzPlayerTargetsThunk());
        }
    }, [dispatch, targetsStatus]);

    const apiTargets: TargetGame[] = Array.isArray(playerTargetsData?.userTargets)
        ? playerTargetsData.userTargets
        : [];
    const displayGames = apiTargets.length > 0 ? apiTargets : STATIC_TARGET_GAMES;

    const handlePlayClick = (game?: TargetGame) => {
        const gameId = game?.game_id || game?.id;
        if (gameId) {
            dispatch(fetchJazzTargetInfoThunk({ gameId, type: "target" }));
        }
        navigate("/targetInfo", {
            state: {
                game_id: gameId,
                gameboost_id: game?.gameboost_id,
                target_score: game?.target_score ?? game?.target,
                target_reward: game?.target_reward ?? game?.prize,
                target_reward_type: game?.target_reward_type,
                bannerImage: getTargetGameImage(game || {}),
                gameTitle: game?.name,
            },
        });
    };

    return (
        <div className="mb-9 overflow-visible mt-2">
            {/* Carousel Slider with 3D Coverflow Effect */}
            <div className="w-full overflow-visible">
                <Swiper
                    effect={"coverflow"}
                    grabCursor={true}
                    centeredSlides={true}
                    loop={displayGames.length > 2}
                    slidesPerView={2.2}
                    spaceBetween={3}
                    autoplay={{
                        delay: 3000,
                        disableOnInteraction: false,
                    }}
                    coverflowEffect={{
                        rotate: 0,       // Angle of rotation for side slides
                        stretch: -10,     // Overlap of cards (negative pulls them closer)
                        depth: 50,       // Z-depth pushing side cards back
                        modifier: 1,      // Effect multiplier
                        slideShadows: false,
                    }}
                    modules={[Autoplay, EffectCoverflow]}
                    className="w-full flex justify-center items-center overflow-visible"
                >
                    {displayGames.map((game, index) => {
                        const targetScore = game?.target_score ?? game?.target ?? "0";
                        const numericTarget = Number(String(targetScore).replace(/,/g, ""));
                        const formattedTarget =
                            !Number.isNaN(numericTarget) && targetScore !== ""
                                ? numericTarget.toLocaleString()
                                : String(targetScore);

                        const rawRewardValue = game?.target_reward ?? game?.prize ?? "0";
                        const extractedPrize =
                            game?.target_reward != null
                                ? game.target_reward
                                : (String(rawRewardValue).match(/(\d[\d,]*)/)?.[1] || rawRewardValue);

                        const fallbackType = String(game?.prize || "").toLowerCase().includes("topup")
                            ? "3"
                            : String(game?.prize || "").toLowerCase().includes("giftkarte") ||
                                String(game?.prize || "").toLowerCase().includes("voucher")
                                ? "4"
                                : "1";

                        const reward = getRewardDisplayInfo({
                            fee_reward_type: game?.target_reward_type ?? fallbackType,
                            fee_prize_1: extractedPrize,
                        });

                        const gameKey = game?.game_id || game?.id || index;
                        const imageUrl = getTargetGameImage(game);

                        return (
                            <SwiperSlide
                                key={gameKey}
                                className="overflow-visible cursor-pointer group relative"
                                onClick={() => handlePlayClick(game)}
                            >
                                {({ isActive }) => (
                                    <div
                                        className={`w-full flex flex-col transition-all duration-500 ease-out relative ${isActive
                                            ? "opacity-100 scale-[1.1]"
                                            : "opacity-90 scale-[0.7]"
                                            }`}
                                    >
                                        {/* Yellow blur glow behind the transparent/opaque banner */}
                                        <div className="absolute top-[40%] left-[50%] -translate-x-[50%] -translate-y-[50%] w-[50%] aspect-square rounded-full bg-[#FFCA20]/25 blur-[5px] pointer-events-none z-0" />

                                        {/* Game Image Banner */}
                                        <div className="relative w-full aspect-[285/380] rounded-xl overflow-visible z-10">
                                            <img
                                                src={imageUrl}
                                                loading="eager"
                                                decoding="async"
                                                className="w-full h-full rounded-lg block object-cover transition-transform duration-500 group-hover:scale-105"
                                                style={{
                                                    filter: "drop-shadow(0 0 10px rgba(255, 203, 32, 0.95))"
                                                }}
                                                alt={game?.name || `Target Game ${gameKey}`}
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "/assets/images/5fruit/285-380-1.png";
                                                }}
                                            />

                                            {/* Floating Play Button on Bottom Right */}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handlePlayClick(game);
                                                }}
                                                className="theme-cta-btn absolute bottom-2 right-2 z-10 w-7 h-7 rounded-full flex items-center justify-center shadow-md active:scale-90 transition-all shrink-0 pointer-events-auto"
                                                aria-label="Play Game"
                                            >
                                                <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                                            </button>
                                        </div>

                                        {/* Target Row */}
                                        <div className="flex items-center justify-center gap-1 py-1.5 pb-0">
                                            <div className="theme-pill-badge flex items-center gap-1 px-2 py-0.5 rounded-full text-xs sm:text-[9px] font-bold shadow-sm whitespace-nowrap">
                                                <Target className="h-4 w-4 shrink-0" />
                                                <span>Target : {formattedTarget}</span>
                                            </div>
                                        </div>

                                        {/* Reward Row */}
                                        <div className="theme-cta-btn flex justify-center items-center px-2 py-1.5 mt-1 rounded-xl whitespace-nowrap min-h-[36px] transition-all duration-300 shadow-[0_2px_8px_rgba(223,162,8,0.2)]">
                                            <div className={`font-semibold flex items-center gap-1 ${reward.kind === "coins" ? "text-sm sm:text-xs" : "text-xs sm:text-[10px]"}`}>
                                                <RewardIcon kind={reward.kind} className="w-5 h-5 shrink-0" />
                                                <span className="tracking-wide font-bold">
                                                    {reward.label}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </SwiperSlide>
                        );
                    })}
                </Swiper>
            </div>
        </div>
    );
};

export default TargetChallengeZone;
