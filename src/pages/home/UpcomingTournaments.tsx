import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "@/app/hooks";
import { fetchJazzLiveTournamentThunk } from "@/features/jazzTournament/jazzTournamentSlice";

interface UpcomingTournament {
    tournament_id: string;
    tournament_name?: string;
    tournament_game_id?: string;
    tournament_description?: string;
    tournament_type?: string;
    tournament_section?: string;
    tournament_start?: string;
    tournament_end?: string;
    tournament_category_id?: string;
    tournament_status?: string;
    fee_reward_type?: string;
    fee_fee?: string;
    fee_prize_1?: string;
    game_image?: string;
    game_image_url?: string;
    banner_type?: string;
    players_joined?: string;
    tournament_game_image?: string;
    tournament_square_image?: string;
    square_image?: string;
    image?: string;
    [key: string]: any;
}

interface UpcomingTournamentsProps {
    upcomingTournaments?: UpcomingTournament[];
    onTournamentClick?: (tournament: any, extraState?: any) => void;
}

const STATIC_UPCOMING_TOURNAMENTS: UpcomingTournament[] = [
    {
        tournament_id: "upcoming-1",
        tournament_name: "Road Racer",
        tournament_game_id: "road-racer",
        tournament_game_image: "/assets/images/smartsurfer/SquareWithoutTitle.webp",
        image: "/assets/images/smartsurfer/SquareWithoutTitle.webp",
    },
    {
        tournament_id: "upcoming-2",
        tournament_name: "Alien Galaxy War",
        tournament_game_id: "7",
        tournament_game_image: "/assets/images/aliengalaxywar/SquareWithoutTitle.png",
        image: "/assets/images/aliengalaxywar/SquareWithoutTitle.png",
    },
    {
        tournament_id: "upcoming-3",
        tournament_name: "Snake Color Break",
        tournament_game_id: "snake-color-break",
        tournament_game_image: "/assets/images/SnakeColorBreak/Square.jpg",
        image: "/assets/images/SnakeColorBreak/Square.jpg",
    },
    {
        tournament_id: "upcoming-4",
        tournament_name: "Air Warfare",
        tournament_game_id: "air-warfare",
        tournament_game_image: "/assets/images/Air Warfare/Square.jpg",
        image: "/assets/images/Air Warfare/Square.jpg",
    },
    {
        tournament_id: "upcoming-5",
        tournament_name: "2 cars",
        tournament_game_id: "2-cars",
        tournament_game_image: "/assets/images/2cars/Square.jpg",
        image: "/assets/images/2cars/Square.jpg",
    },
    {
        tournament_id: "upcoming-6",
        tournament_name: "Jago",
        tournament_game_id: "jago",
        tournament_game_image: "/assets/images/Jago/Square.jpg",
        image: "/assets/images/Jago/Square.jpg",
    },
    {
        tournament_id: "upcoming-7",
        tournament_name: "Gogi Adventure",
        tournament_game_id: "gogi-adventure",
        tournament_game_image: "/assets/images/Gogi Adventure/Square.jpg",
        image: "/assets/images/Gogi Adventure/Square.jpg",
    },
    {
        tournament_id: "upcoming-8",
        tournament_name: "Ninja Dragon",
        tournament_game_id: "14",
        tournament_game_image: "/assets/images/NinjaDragon/Square.jpg",
        image: "/assets/images/NinjaDragon/Square.jpg",
    },
    {
        tournament_id: "upcoming-9",
        tournament_name: "Knife Ninja",
        tournament_game_id: "knife-ninja",
        tournament_game_image: "/assets/images/KnifeNinja/Square.jpg",
        image: "/assets/images/KnifeNinja/Square.jpg",
    },
    {
        tournament_id: "upcoming-10",
        tournament_name: "Barbarian",
        tournament_game_id: "barbarian",
        tournament_game_image: "/assets/images/Barbarian/Square.jpg",
        image: "/assets/images/Barbarian/Square.jpg",
    },
    {
        tournament_id: "upcoming-11",
        tournament_name: "Traffic",
        tournament_game_id: "traffic",
        tournament_game_image: "/assets/images/Traffic/Square.jpg",
        image: "/assets/images/Traffic/Square.jpg",
    },
    {
        tournament_id: "upcoming-12",
        tournament_name: "Samurai Panda",
        tournament_game_id: "samurai-panda",
        tournament_game_image: "/assets/images/Samurai Panda/Square.jpg",
        image: "/assets/images/Samurai Panda/Square.jpg",
    },
    {
        tournament_id: "upcoming-13",
        tournament_name: "Box Tower",
        tournament_game_id: "27",
        tournament_game_image: "/assets/images/Box Tower/Square.jpg",
        image: "/assets/images/Box Tower/Square.jpg",
    },
    {
        tournament_id: "upcoming-14",
        tournament_name: "Dunk Ball",
        tournament_game_id: "117",
        tournament_game_image: "/assets/images/Dunk Ball/Square.jpg",
        image: "/assets/images/Dunk Ball/Square.jpg",
    },
    {
        tournament_id: "upcoming-15",
        tournament_name: "Friends Cricket",
        tournament_game_id: "cricket",
        tournament_game_image: "/assets/images/Friends Cricket/Square.jpg",
        image: "/assets/images/Friends Cricket/Square.jpg",
    },
    {
        tournament_id: "upcoming-16",
        tournament_name: "Cube Dash",
        tournament_game_id: "cube-dash",
        tournament_game_image: "/assets/images/Cube Dash/Square.jpg",
        image: "/assets/images/Cube Dash/Square.jpg",
    },
];

const getGameImage = (game: UpcomingTournament) => {
    // 1. Direct API image properties (prioritize square if provided, then any tournament/game image)
    const rawImage =
        game?.tournament_square_image ||
        game?.square_image ||
        game?.tournament_game_image ||
        game?.game_image_url ||
        game?.game_image ||
        game?.image;

    if (rawImage) {
        const cleaned = String(rawImage).replace(/\\/g, "").trim();
        if (cleaned.startsWith("http://") || cleaned.startsWith("https://") || cleaned.startsWith("/")) {
            return cleaned;
        }
        return `http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/${cleaned}`;
    }

    // 2. Fallback to dedicated local banners if no image was provided in API response
    const name = (game?.tournament_name || game?.name || "").toLowerCase().trim();
    if (name.includes("ninja") && name.includes("dragon")) {
        return "/assets/images/NinjaDragon/Square.jpg";
    }
    if (name.includes("alien galaxy")) {
        return "/assets/images/aliengalaxywar/SquareWithoutTitle.png";
    }
    if (name.includes("stick monkey")) {
        return "/assets/images/Stick Monkey.png";
    }
    if (name.includes("box tower")) {
        return "/assets/images/Box Tower/Square.jpg";
    }
    if (name.includes("dunk ball")) {
        return "/assets/images/Dunk Ball/Square.jpg";
    }
    if (name.includes("friends cricket") || name.includes("cricket")) {
        return "/assets/images/Friends Cricket/Square.jpg";
    }
    if (name.includes("cube dash")) {
        return "/assets/images/Cube Dash/Square.jpg";
    }
    if (name.includes("knife") || name.includes("ninja")) {
        return "/assets/images/KnifeNinja/Square.jpg";
    }
    if (name.includes("smart surfer") || name.includes("road racer")) {
        return "/assets/images/smartsurfer/SquareWithoutTitle.webp";
    }
    if (name.includes("snake") || name.includes("color break")) {
        return "/assets/images/SnakeColorBreak/Square.jpg";
    }
    if (name.includes("air warfare")) {
        return "/assets/images/Air Warfare/Square.jpg";
    }
    if (name.includes("2cars") || name.includes("2 cars")) {
        return "/assets/images/2cars/Square.jpg";
    }
    if (name.includes("jago")) {
        return "/assets/images/Jago/Square.jpg";
    }
    if (name.includes("gogi")) {
        return "/assets/images/Gogi Adventure/Square.jpg";
    }
    if (name.includes("barbarian")) {
        return "/assets/images/Barbarian/Square.jpg";
    }
    if (name.includes("traffic")) {
        return "/assets/images/Traffic/Square.jpg";
    }
    if (name.includes("samurai")) {
        return "/assets/images/Samurai Panda/Square.jpg";
    }
    if (name.includes("swing robber")) {
        return "/assets/images/Swing Robber/Square.jpg";
    }
    if (name.includes("chase racing")) {
        return "/assets/images/Chase Racing/Square.jpg";
    }
    if (name.includes("tiny defender")) {
        return "/assets/images/Tiny Defender/Square.jpg";
    }
    if (name.includes("tropical slasher")) {
        return "/assets/images/Tropical Slasher/Square.jpg";
    }
    if (name.includes("turnon")) {
        return "/assets/images/TurnOn/Square.jpg";
    }
    if (name.includes("halloween bubble")) {
        return "/assets/images/Halloween Bubble/Square.jpg";
    }
    if (name.includes("leap and jump") || name.includes("leap jump")) {
        return "/assets/images/Leap and Jump/Square.jpg";
    }
    if (name.includes("number snake")) {
        return "/assets/images/Number Snake/Square.jpg";
    }
    if (name.includes("leaves boy")) {
        return "/assets/images/Leaves Boy/Square.jpg";
    }
    if (name.includes("fruit")) {
        return "/assets/images/5fruit/square.jpg";
    }
    if (name.includes("color up")) {
        return "/assets/images/Color Up/square.jpg";
    }
    if (name.includes("pistol") || name.includes("bottle")) {
        return "/assets/images/Pistol Bottles/square.jpg";
    }

    return "/assets/images/NinjaDragon/Square.jpg";
};

const UpcomingTournaments: React.FC<UpcomingTournamentsProps> = ({
    upcomingTournaments,
    onTournamentClick,
}) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const displayTournaments = (upcomingTournaments && upcomingTournaments.length > 0)
        ? upcomingTournaments
        : STATIC_UPCOMING_TOURNAMENTS;

    const handleTournamentClick = (game: UpcomingTournament) => {
        const tournamentId = game?.tournament_id;
        const bannerImg = getGameImage(game);
        const title = game?.tournament_name || "Upcoming Tournament";
        if (onTournamentClick) {
            onTournamentClick(game, {
                fromUpcoming: true,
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
                    fromUpcoming: true,
                    bannerImage: bannerImg,
                    gameTitle: title,
                },
            });
        }
    };

    if (!displayTournaments || displayTournaments.length === 0) {
        return null;
    }

    // Multiply elements to ensure seamless loop like CategoryNavigationTesting
    const repeatCount = Math.max(3, Math.ceil(15 / displayTournaments.length));
    const itemsToLoop = Array(repeatCount).fill(displayTournaments).flat();

    return (
        <div className="relative overflow-hidden py-2">
            <div
                className="flex gap-3 w-max px-2 animate-slide-right hover:[animation-play-state:paused] will-change-transform"
                style={{ animationDuration: "20s" }}
            >
                {itemsToLoop.map((tournament, index) => {
                    const imageUrl = getGameImage(tournament);

                    return (
                        <div
                            key={`${tournament?.tournament_id || index}-${index}`}
                            onClick={() => handleTournamentClick(tournament)}
                            className="flex flex-col items-center cursor-pointer group transition-transform duration-300 active:scale-95"
                        >
                            {/* Premium Image Card Container (Square shape reference from CategoryNavigationTesting) */}
                            <div
                                className="theme-tile-frame w-[110px] h-[110px] rounded-[2rem] p-1 flex items-center justify-center transition-all duration-300 overflow-hidden group-hover:shadow-[0_6px_20px_rgba(255,202,32,0.25)]"
                            >
                                <img
                                    src={imageUrl}
                                    alt={tournament?.tournament_name || "Upcoming Tournament"}
                                    loading="eager"
                                    decoding="async"
                                    className="w-full h-full object-cover rounded-[1.75rem] transition-transform duration-500 group-hover:scale-110"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = "/assets/images/NinjaDragon/Square.jpg";
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default UpcomingTournaments;
