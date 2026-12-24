import { Navigation, Pagination, Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import SectionLabel from "./SectionLabel";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Play } from "lucide-react";
import { useTheme } from "next-themes";
import { useAppDispatch } from "@/app/hooks";
import { fetchJazzLiveTournamentThunk } from "@/features/jazzTournament/jazzTournamentSlice";
import { getTournamentPrizePoolInfo, RewardIcon } from "@/utils/rewardUtils";

interface HeroGames {
    tournament_id: string;
    tournament_name: string;
    tournament_game_id: string;
    tournament_description: string;
    tournament_type: string;
    tournament_section: string;
    tournament_start: string;
    tournament_end: string;
    tournament_category_id: string;
    tournament_status: string;
    added_on: string;
    updated_on: string;
    fee_id: string;
    fee_tournament_id: string;
    fee_country_id: string;
    fee_reward_type: string;
    fee_fee: string;
    fee_prize_1: string;
    fee_prize_2: string;
    fee_prize_3: string;
    fee_prize_4: string;
    fee_prize_5: string;
    fee_prize_6: string;
    fee_prize_7: string;
    fee_prize_8: string;
    fee_prize_9: string;
    fee_prize_10?: string | null;
    fee_prize_11?: string | null;
    fee_prize_12?: string | null;
    banner_type: string;
    players_joined: string;
    tournament_game_image: string;
    current_rank: string;
}

interface HeroSliderTwoProps {
    heroGames: HeroGames[];
    onCountdownChange?: (countdown: string) => void;
    onTournamentClick?: (tournament: any, extraState?: any) => void;
}

const gradientClasses = ["gradient-1", "gradient-2"];

const getGradientClass = (id: string) => {
    const index = Number(id) % gradientClasses.length;
    return gradientClasses[index];
};

const getGameImage = (gameName: string, defaultImage: string) => {
    if (defaultImage) {
        const cleaned = String(defaultImage).replace(/\\/g, "");
        if (cleaned.startsWith("http://") || cleaned.startsWith("https://") || cleaned.startsWith("/")) {
            return cleaned;
        }
        return `http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/${cleaned}`;
    }
    return "/assets/images/5fruit/Vip-tournament.png";
};

const HeroSliderTwoNewTesting: React.FC<HeroSliderTwoProps> = ({ heroGames, onCountdownChange, onTournamentClick }) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";
    const [countdowns, setCountdowns] = useState<Record<string, string>>({});
    const [activeIndex, setActiveIndex] = useState(0);

    const handleGameClick = (game: HeroGames) => {
        if (onTournamentClick) {
            onTournamentClick(game, {
                bannerImage: getGameImage(game?.tournament_name, game?.tournament_game_image),
                gameTitle: game?.tournament_name,
            });
        } else {
            if (game?.tournament_id) {
                dispatch(fetchJazzLiveTournamentThunk(game.tournament_id));
            }
            navigate("/tournamentPageStatic", {
                state: {
                    tournament_id: game?.tournament_id,
                    bannerImage: getGameImage(game?.tournament_name, game?.tournament_game_image),
                    gameTitle: game?.tournament_name,
                },
            });
        }
    };

    // Function to calculate countdown
    const calculateCountdown = (endTime: string) => {
        const end = new Date(endTime).getTime();
        const now = Date.now();
        const diff = end - now;

        if (diff <= 0) return "00d:00h:00m:00s";

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        return `${String(days).padStart(2, "0")}d:${String(hours).padStart(
            2,
            "0"
        )}h:${String(minutes).padStart(2, "0")}m:${String(seconds).padStart(
            2,
            "0"
        )}s`;
    };

    // Update countdowns every second
    useEffect(() => {
        const timer = setInterval(() => {
            const updated: Record<string, string> = {};
            heroGames?.forEach((game) => {
                updated[game.tournament_id] = calculateCountdown(game.tournament_end);
            });
            setCountdowns(updated);
        }, 1000);

        return () => clearInterval(timer);
    }, [heroGames]);

    // Send active countdown up to parent
    useEffect(() => {
        if (onCountdownChange) {
            const activeGame = heroGames?.[activeIndex];
            const activeCountdown = activeGame ? countdowns[activeGame.tournament_id] : "";
            onCountdownChange(activeCountdown || "Loading...");
        }
    }, [activeIndex, countdowns, heroGames, onCountdownChange]);

    return (
        <>
            {heroGames && heroGames?.length > 0 && (
                <>
                    <div className="">
                        <div className="rounded-2xl">
                            <Swiper
                                loop={true}
                                centeredSlides={true}
                                slidesPerView={1}
                                spaceBetween={20}
                                autoplay={{
                                    delay: 2500,
                                    disableOnInteraction: false,
                                }}
                                pagination={{
                                    el: ".tns-nav",
                                    clickable: true,
                                }}
                                modules={[Pagination, Navigation, Autoplay]}
                                navigation={{
                                    nextEl: ".next-button",
                                    prevEl: ".prev-button",
                                }}
                                onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                                className="tiny-slider-one rounded-2xl"
                            >
                                {heroGames?.map((game, index: any) => {
                                    const reward = getTournamentPrizePoolInfo(game);

                                    return (
                                        <SwiperSlide
                                            key={game?.tournament_game_id}
                                            onClick={() => handleGameClick(game)}
                                            className="overflow-hidden cursor-pointer"
                                        >
                                            <div
                                                className="w-full flex flex-col gap-0 overflow-hidden rounded-[24px] transition-all duration-200 active:scale-[0.98]"
                                                style={{
                                                    borderColor: "var(--hero-card-border)",
                                                    boxShadow: "var(--hero-card-shadow)",
                                                }}
                                            >
                                                {/* Game Banner Image */}
                                                <div className="relative w-full aspect-video rounded-[18px] overflow-hidden shadow-sm">
                                                    <img
                                                        src={getGameImage(game?.tournament_name, game?.tournament_game_image)}
                                                        alt={game?.tournament_name}
                                                        // loading="lazy"
                                                        // @ts-ignore
                                                        fetchPriority="high"
                                                        decoding="async"
                                                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = "/assets/images/5fruit/Vip-tournament.png";
                                                        }}
                                                    />

                                                    {/* Floating My Rank card without Medal */}
                                                    {Number(game?.current_rank) > 0 && (
                                                        <div className="theme-pill-badge absolute bottom-2.5 left-2.5 z-10 p-2 px-3 rounded-[12px] shadow-lg min-w-[65px] flex flex-col justify-center">
                                                            <div className="text-[10px] font-bold uppercase tracking-widest leading-none opacity-85">
                                                                My Rank
                                                            </div>
                                                            <div className="text-[10px] font-bold theme-accent-text mt-1 leading-none">
                                                                #{game?.current_rank}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                {/* Prize Pool & Play Button */}
                                                <div className="theme-hero-footer flex justify-between items-center mx-1 px-2.5 py-2 rounded-b-[24px] transition-all duration-300">
                                                    <div className="flex items-center gap-2 min-w-0 flex-1 pr-2">
                                                        <RewardIcon
                                                            kind={reward.kind}
                                                            className="w-8 h-8 shrink-0 theme-accent-text"
                                                        />
                                                        <div className="min-w-0">
                                                            <div className="text-xs font-bold leading-none tracking-[0.5px] theme-muted-text dark:text-white">Prize Pool</div>
                                                            <div className="text-sm font-bold mt-1 tracking-[0.5px] leading-tight line-clamp-2 text-foreground dark:text-brand-yellow-100">
                                                                {reward.label}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <button
                                                        className="theme-cta-btn px-3 py-2 rounded-xl flex items-center justify-center gap-1 text-sm font-bold shadow-md active:scale-90 transition-all shrink-0 pointer-events-auto"
                                                        aria-label="Play Game"
                                                    >
                                                        <Play className="w-3.5 h-3.5 fill-current" />
                                                        Play
                                                    </button>
                                                </div>
                                            </div>
                                        </SwiperSlide>
                                    );
                                })}
                            </Swiper>
                        </div>
                    </div>
                </>
            )}
        </>
    );
};

export default HeroSliderTwoNewTesting;
