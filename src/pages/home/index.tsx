import React, { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { fetchJazzHomeDataThunk } from "@/features/jazzHome/jazzHomeSlice";
import { fetchJazzLiveTournamentThunk } from "@/features/jazzTournament/jazzTournamentSlice";
import { fetchJazzSpinWinInfoThunk, fetchJazzSpinJSONThunk } from "@/features/jazzSpinWin/jazzSpinWinSlice";
import { Link, useNavigate } from "react-router-dom";
import { Trophy, Calendar, Star, Target, Clock } from "lucide-react";
import { useTheme } from "next-themes";
import TargetChallengeZone from "./TargetChallengeZone";
import DailyTournamentMixedTesting from "./DailyTournamentMixedTesting";
import WeeklyTournamentTestingV2 from "./WeeklyTournamentTestingV2";
import UpcomingTournaments from "./UpcomingTournaments";
import { TopBarUpdatedNew } from "@/components/TopBarUpdatedNew";
import { BottomNavBarNew } from "@/components/BottomNavBarNew";
import HeroSliderTwoNewTesting from "./HeroSliderTwoNewTesting";

const PopupBannerUpdated = lazy(() => import("@/components/PopupBannerUpdated"));
const PopupSpinWheel = lazy(() => import("@/components/PopupSpinWheel"));
const DailyLoginBonusPopupOld = lazy(() =>
  import("@/components/DailyLoginBonusPopupOld").then((m) => ({ default: m.DailyLoginBonusPopupOld }))
);
const SpinUsedPopup = lazy(() => import("@/components/SpinUsedPopup"));
const JazzPremiumZone = lazy(() => import("./JazzPremiumZone"));
const JazzPremiumZoneNew = lazy(() => import("./JazzPremiumZoneNew"));

/* ─── Instant Image Cache Warmer & Preloader ─────────────────────────────── */

const DEFAULT_HERO_TOURNAMENTS = [
  {
    tournament_id: "1",
    tournament_name: "Pistol & bottles",
    tournament_game_id: "4",
    tournament_description: "Pistol & bottles",
    tournament_type: "1",
    tournament_section: "2",
    tournament_start: "2025-08-06 10:00:00",
    tournament_end: "2026-12-31 10:00:00",
    tournament_category_id: "1",
    tournament_status: "1",
    added_on: "1795630063",
    updated_on: "1795630063",
    fee_id: "1",
    fee_tournament_id: "1",
    fee_country_id: "27",
    fee_reward_type: "1",
    fee_fee: "0",
    fee_prize_1: "3000",
    fee_prize_2: "2000",
    fee_prize_3: "1000",
    fee_prize_4: "500",
    fee_prize_5: "200",
    fee_prize_6: "100",
    fee_prize_7: "0",
    fee_prize_8: "0",
    fee_prize_9: "0",
    game_image: "4.webp",
    banner_type: "0",
    players_joined: "2",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/4.webp",
    current_rank: "1",
    current_score: "75"
  }
];

const DEFAULT_DAILY_TOURNAMENTS = [
  {
    tournament_id: "2",
    tournament_name: "Ninja Dragon",
    tournament_game_id: "14",
    tournament_description: "Ninja Dragon",
    tournament_type: "1",
    tournament_section: "1",
    tournament_start: "2025-08-06 10:00:00",
    tournament_end: "2026-12-31 10:00:00",
    tournament_category_id: "2",
    tournament_status: "1",
    added_on: "1795630284",
    updated_on: "1795630284",
    fee_id: "2",
    fee_tournament_id: "2",
    fee_country_id: "27",
    fee_reward_type: "1",
    fee_fee: "0",
    fee_prize_1: "3018",
    fee_prize_2: "2000",
    fee_prize_3: "1000",
    fee_prize_4: "500",
    fee_prize_5: "200",
    fee_prize_6: "0",
    fee_prize_7: "0",
    fee_prize_8: "0",
    fee_prize_9: "0",
    game_image: "14.webp",
    banner_type: "0",
    players_joined: "2",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/suggested_games/14.webp",
    current_rank: "1",
    current_score: "4233"
  },
  {
    tournament_id: "3",
    tournament_name: "Box tower",
    tournament_game_id: "27",
    tournament_description: "Box tower",
    tournament_type: "1",
    tournament_section: "1",
    tournament_start: "2025-08-06 10:00:00",
    tournament_end: "2026-12-31 10:00:00",
    tournament_category_id: "4",
    tournament_status: "1",
    added_on: "1795630488",
    updated_on: "1795630488",
    fee_id: "3",
    fee_tournament_id: "3",
    fee_country_id: "27",
    fee_reward_type: "1",
    fee_fee: "0",
    fee_prize_1: "3000",
    fee_prize_2: "2000",
    fee_prize_3: "1000",
    fee_prize_4: "500",
    fee_prize_5: "200",
    fee_prize_6: "0",
    fee_prize_7: "0",
    fee_prize_8: "0",
    fee_prize_9: "0",
    game_image: "27.webp",
    banner_type: "0",
    players_joined: "2",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/suggested_games/27.webp",
    current_rank: "1",
    current_score: "20"
  },
  {
    tournament_id: "4",
    tournament_name: "Dunk Ball",
    tournament_game_id: "117",
    tournament_description: "Dunk Ball",
    tournament_type: "1",
    tournament_section: "1",
    tournament_start: "2025-08-06 10:00:00",
    tournament_end: "2026-12-31 10:00:00",
    tournament_category_id: "5",
    tournament_status: "1",
    added_on: "1795630523",
    updated_on: "1795630523",
    fee_id: "4",
    fee_tournament_id: "4",
    fee_country_id: "27",
    fee_reward_type: "1",
    fee_fee: "0",
    fee_prize_1: "3000",
    fee_prize_2: "2000",
    fee_prize_3: "1000",
    fee_prize_4: "500",
    fee_prize_5: "200",
    fee_prize_6: "0",
    fee_prize_7: "0",
    fee_prize_8: "0",
    fee_prize_9: "0",
    game_image: "114.webp",
    banner_type: "0",
    players_joined: "1",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/suggested_games/114.webp",
    current_rank: "1",
    current_score: "29"
  }
];

const DEFAULT_WEEKLY_TOURNAMENTS = [
  {
    tournament_id: "5",
    tournament_name: "Alien Galaxy War",
    tournament_game_id: "7",
    tournament_description: "Alien Galaxy War",
    tournament_type: "1",
    tournament_section: "3",
    tournament_start: "2025-08-06 10:00:00",
    tournament_end: "2026-12-31 10:00:00",
    tournament_category_id: "1",
    tournament_status: "1",
    added_on: "1795630537",
    updated_on: "1795630537",
    fee_id: "5",
    fee_tournament_id: "5",
    fee_country_id: "27",
    fee_reward_type: "1",
    fee_fee: "0",
    fee_prize_1: "4000",
    fee_prize_2: "3000",
    fee_prize_3: "2000",
    fee_prize_4: "1000",
    fee_prize_5: "500",
    fee_prize_6: "200",
    fee_prize_7: "0",
    fee_prize_8: "0",
    fee_prize_9: "0",
    game_image: "7.webp",
    banner_type: "0",
    players_joined: "2",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/7.webp",
    current_rank: "1",
    current_score: "27575"
  },
  {
    tournament_id: "6",
    tournament_name: "Stick Monkey",
    tournament_game_id: "86",
    tournament_description: "Stick Monkey",
    tournament_type: "1",
    tournament_section: "3",
    tournament_start: "2025-08-06 10:00:00",
    tournament_end: "2026-12-31 10:00:00",
    tournament_category_id: "2",
    tournament_status: "1",
    added_on: "1795630549",
    updated_on: "1795630549",
    fee_id: "6",
    fee_tournament_id: "6",
    fee_country_id: "27",
    fee_reward_type: "1",
    fee_fee: "0",
    fee_prize_1: "4000",
    fee_prize_2: "3000",
    fee_prize_3: "2000",
    fee_prize_4: "1000",
    fee_prize_5: "500",
    fee_prize_6: "200",
    fee_prize_7: "0",
    fee_prize_8: "0",
    fee_prize_9: "0",
    game_image: "86.webp",
    banner_type: "0",
    players_joined: "1",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/86.webp",
    current_rank: "1",
    current_score: "16"
  }
];

/* const DEFAULT_UPCOMING_TOURNAMENTS = [
  {
    tournament_id: "upcoming-1",
    tournament_name: "Ninja Dragon",
    tournament_game_id: "14",
    tournament_description: "Ninja Dragon Tournament",
    tournament_start: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    tournament_end: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    fee_reward_type: "1",
    fee_prize_1: "30000",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/suggested_games/14.webp",
  },
  {
    tournament_id: "upcoming-2",
    tournament_name: "Alien Galaxy War",
    tournament_game_id: "7",
    tournament_description: "Alien Galaxy War Tournament",
    tournament_start: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    tournament_end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    fee_reward_type: "1",
    fee_prize_1: "50000",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/7.webp",
  },
  {
    tournament_id: "upcoming-3",
    tournament_name: "Box Tower",
    tournament_game_id: "27",
    tournament_description: "Box Tower Tournament",
    tournament_start: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    tournament_end: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
    fee_reward_type: "1",
    fee_prize_1: "25000",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/suggested_games/27.webp",
  },
  {
    tournament_id: "upcoming-4",
    tournament_name: "Dunk Ball",
    tournament_game_id: "117",
    tournament_description: "Dunk Ball Tournament",
    tournament_start: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    tournament_end: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
    fee_reward_type: "1",
    fee_prize_1: "20000",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/suggested_games/114.webp",
  },
  {
    tournament_id: "upcoming-5",
    tournament_name: "Stick Monkey",
    tournament_game_id: "86",
    tournament_description: "Stick Monkey Tournament",
    tournament_start: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    tournament_end: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    fee_reward_type: "1",
    fee_prize_1: "40000",
    tournament_game_image: "http://jazzgplapi.gamenow.com.pk/uploads/webp/640X360/86.webp",
  },
  {
    tournament_id: "upcoming-6",
    tournament_name: "Air Warfare",
    tournament_game_id: "air-warfare",
    tournament_description: "Air Warfare Tournament",
    tournament_start: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    tournament_end: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000).toISOString(),
    fee_reward_type: "1",
    fee_prize_1: "35000",
    tournament_game_image: "/assets/images/Air Warfare/Square.jpg",
  }
]; */

/* ─── Section Header ─────────────────────────────────────────────────────── */

interface SectionHeaderProps {
  title: string;
  icon?: React.ReactNode;
  accent?: "purple" | "blue" | "aqua";
  action?: { label: string; href: string };
  extra?: React.ReactNode;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  icon,
  accent = "purple",
  action,
  extra,
}) => {
  return (
    <div className="flex items-center justify-between mb-4.5 px-0.5">
      <div className="flex items-center gap-2.5 mb-1">
        {/* Icon */}
        {icon && (
          <span className="theme-section-icon flex items-center justify-center p-2 rounded-xl shadow-sm">
            {icon}
          </span>
        )}
        {/* Title */}
        <h2 className="theme-section-title font-semibold text-[16px] tracking-wide">
          {title}
        </h2>
      </div>
      {extra ? (
        extra
      ) : (
        action && (
          <Link
            to={action.href}
            className="text-[10px] font-black theme-accent-text hover:opacity-80 transition-opacity flex items-center gap-0.5"
          >
            {action.label}
            <span className="text-[9px] font-black">&gt;</span>
          </Link>
        )
      )}
    </div>
  );
};

/* ─── Section Wrapper ─────────────────────────────────────────────────────── */

const Section: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => (
  <div className={`mb-0 ${className}`}>
    {children}
  </div>
);

/* ─── Spin & Win Banner ───────────────────────────────────────────────────── */

const resolveSpinEligibility = (info: any) => {
  if (!info) return { eligible: false, message: "" };
  const restricted =
    typeof info.restricted_access === "string"
      ? info.restricted_access.trim()
      : "";
  const eligible = info.status === true && !restricted;
  const message =
    info.status === false
      ? info.message ||
      "Sorry, you already used Spin & Win today. Come back tomorrow to spin again."
      : restricted;
  return { eligible, message };
};

const SpinWinBanner: React.FC<{
  onSpinAlreadyUsed?: (message: string) => void;
}> = ({ onSpinAlreadyUsed }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { spinWinInfo } = useAppSelector((state) => state.jazzSpinWin);
  const [checkingSpin, setCheckingSpin] = useState(false);

  const handleBannerClick = async () => {
    if (checkingSpin) return;

    let currentInfo: any = spinWinInfo;
    if (!currentInfo) {
      setCheckingSpin(true);
      try {
        const res: any = await dispatch(fetchJazzSpinWinInfoThunk()).unwrap();
        currentInfo = res?.data
          ? { status: res.status, message: res.message, ...res.data }
          : res;
      } catch (err) {
        console.error("Failed to check spin eligibility:", err);
        navigate("/spinandwin");
        return;
      } finally {
        setCheckingSpin(false);
      }
    }

    const { eligible, message } = resolveSpinEligibility(currentInfo);
    if (eligible) {
      navigate("/spinandwin");
    } else if (onSpinAlreadyUsed) {
      onSpinAlreadyUsed(message);
    } else {
      navigate("/spinandwin");
    }
  };

  return (
    <div
      onClick={handleBannerClick}
      className="w-full rounded-2xl overflow-hidden cursor-pointer
               shadow-sm transition-all duration-300
               active:scale-95 hover:border-primary/40 px-1"
    >
      <div className="relative">
        <img
          src="/assets/images/spinbanner.jpg"
          alt="Spin and Win"
          loading="lazy"
          decoding="async"
          width={640}
          height={200}
          className="w-full h-auto rounded-lg transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    </div>
  );
};

/* ─── Loading skeleton ────────────────────────────────────────────────────── */

const SkeletonPulse: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`animate-pulse rounded-xl bg-white/[0.06] ${className}`} />
);

const LoadingSkeleton: React.FC = () => (
  <div className="p-4 space-y-6">
    <SkeletonPulse className="h-44 w-full" />
    <div className="space-y-2">
      <SkeletonPulse className="h-4 w-1/3" />
      <SkeletonPulse className="h-28 w-full" />
    </div>
    <div className="space-y-2">
      <SkeletonPulse className="h-4 w-1/3" />
      <SkeletonPulse className="h-28 w-full" />
    </div>
    <div className="space-y-2">
      <SkeletonPulse className="h-4 w-1/3" />
      <div className="grid grid-cols-2 gap-3">
        <SkeletonPulse className="h-36" />
        <SkeletonPulse className="h-36" />
      </div>
    </div>
  </div>
);

/* ─── Category Navigation ────────────────────────────────────────────────── */

const categories = [
  { id: "all", label: "Friends Cricket", image: "/assets/images/5fruit/square.jpg" },
  { id: "action", label: "Zombie Uprising", image: "/assets/images/Color Up/square.jpg" },
  { id: "moba", label: "Tropical Slicer", image: "/assets/images/Pistol Bottles/square.jpg" },
  { id: "racing", label: "Road Racer", image: "/assets/images/smartsurfer/SquareWithoutTitle.webp" },
  { id: "sports", label: "Sports", image: "/assets/images/smartsurfer/SquareWithTitle.webp" },
  { id: "puzzle", label: "Puzzle", image: "/assets/images/aliengalaxywar/SquareWithTitle.png" },
  { id: "all", label: "Puzzle", image: "/assets/images/aliengalaxywar/SquareWithoutTitle.png" },
  { id: "action", label: "Snake Color Break", image: "/assets/images/SnakeColorBreak/Square.jpg" },
  { id: "moba", label: "Air Warfare", image: "/assets/images/Air Warfare/Square.jpg" },
  { id: "racing", label: "2 cars", image: "/assets/images/2cars/Square.jpg" },
  { id: "puzzle", label: "Jago", image: "/assets/images/Jago/Square.jpg" },
  { id: "sports", label: "Gogi Adventure", image: "/assets/images/Gogi Adventure/Square.jpg" },
  { id: "all", label: "Ninja Dragon", image: "/assets/images/NinjaDragon/Square.jpg" },
  { id: "action", label: "Knife Ninja", image: "/assets/images/KnifeNinja/Square.jpg" },
  { id: "moba", label: "Barbarian", image: "/assets/images/Barbarian/Square.jpg" },
  { id: "racing", label: "Traffic", image: "/assets/images/Traffic/Square.jpg" },
  { id: "sports", label: "Samurai Panda", image: "/assets/images/Samurai Panda/Square.jpg" },
  { id: "moba", label: "Barbarian", image: "/assets/images/Barbarian/Square.jpg" },
  { id: "racing", label: "Traffic", image: "/assets/images/Traffic/Square.jpg" },
  { id: "sports", label: "Samurai Panda", image: "/assets/images/Samurai Panda/Square.jpg" },
  { id: "moba", label: "Barbarian", image: "/assets/images/Barbarian/Square.jpg" },
  { id: "racing", label: "Traffic", image: "/assets/images/Traffic/Square.jpg" },
  { id: "sports", label: "Samurai Panda", image: "/assets/images/Samurai Panda/Square.jpg" },
  { id: "moba", label: "Swing Robber", image: "/assets/images/Swing Robber/Square.jpg" },
  { id: "racing", label: "Chase Racing", image: "/assets/images/Chase Racing/Square.jpg" },
  { id: "sports", label: "Box Tower", image: "/assets/images/Box Tower/Square.jpg" },
  { id: "moba", label: "Swing Robber", image: "/assets/images/Swing Robber/Square.jpg" },
  { id: "racing", label: "Chase Racing", image: "/assets/images/Chase Racing/Square.jpg" },
  { id: "sports", label: "Box Tower", image: "/assets/images/Box Tower/Square.jpg" },
  { id: "moba", label: "Tiny Defender", image: "/assets/images/Tiny Defender/Square.jpg" },
  { id: "racing", label: "2Cars Adventure", image: "/assets/images/2Cars Adventures/Square.jpg" },
  { id: "puzzle", label: "Tropical Slasher", image: "/assets/images/Tropical Slasher/Square.jpg" },
  { id: "sports", label: "TurnOn", image: "/assets/images/TurnOn/Square.jpg" },
  { id: "all", label: "Halloween Bubble", image: "/assets/images/Halloween Bubble/Square.jpg" },
  { id: "action", label: "Leap and Jump", image: "/assets/images/Leap and Jump/Square.jpg" },
  { id: "moba", label: "Dunk Ball", image: "/assets/images/Dunk Ball/Square.jpg" },
  { id: "racing", label: "Friends Cricket", image: "/assets/images/Friends Cricket/Square.jpg" },
  { id: "sports", label: "Cube Dash", image: "/assets/images/Cube Dash/Square.jpg" },
  { id: "moba", label: "Number Snake", image: "/assets/images/Number Snake/Square.jpg" },
  { id: "racing", label: "Leaves Boy", image: "/assets/images/Leaves Boy/Square.jpg" },
];

const trendingCategories = [
  { id: "all", label: "All Games", image: "/assets/images/Road Racer.png" },
  { id: "action", label: "Action", image: "/assets/images/friend cricket.png" },
  { id: "shooter", label: "Shooter", image: "/assets/images/color up.png" },
  { id: "moba", label: "MOBA", image: "/assets/images/Tropical Slicer.png" },
  { id: "racing", label: "Racing", image: "/assets/images/car_raing.png" },
  { id: "adventure", label: "Adventure", image: "/assets/images/gogi.png" },
  { id: "sports", label: "Sports", image: "/assets/images/friend cricket.png" },
  { id: "arcade", label: "Arcade", image: "/assets/images/Alien Galaxy.png" },
  { id: "puzzle", label: "Puzzle", image: "/assets/images/box tower.jpeg" }
];

const CategoryNavigation = ({ categoriesList = categories }: { categoriesList?: typeof categories }) => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("all");

  const handleCategoryClick = (catId: string, label: string) => {
    setActiveCategory(catId);
    navigate("/games", { state: { scrollToCategory: label === "All Games" ? "" : label } });
  };

  return (
    <div className="relative overflow-hidden py-1">
      <div
        className="flex gap-1 w-max px-2 animate-slide-right hover:[animation-play-state:paused] will-change-transform"
        style={{ animationDuration: "15s" }}
      >
        {[...categoriesList, ...categoriesList, ...categoriesList].map((cat, index) => {
          const isActive = activeCategory === cat.id;
          const imageUrl = cat.image;

          return (
            <div
              key={`${cat.id}-${index}`}
              onClick={() => handleCategoryClick(cat.id, cat.label)}
              className="flex flex-col items-center gap-1 cursor-pointer transition-transform duration-200 active:scale-95"
            >
              {/* Glassmorphic Circle Container */}
              <div
                className={` w-[110px] h-[110px] rounded-full flex items-center justify-center border-2 backdrop-blur-[12px] transition-all duration-300 ${isActive
                  ? "bg-brand-yellow-100/25 dark:bg-brand-yellow-100/15 border-brand-yellow-100 dark:border-brand-yellow-100/80 shadow-[0_6px_15px_rgba(255,202,32,0.25)] "
                  : "bg-white/70 dark:bg-white/[0.03] border-brand-yellow-200/30 dark:border-brand-yellow-100/10 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
                  }`}
              >
                <img
                  src={imageUrl}
                  alt={cat.label}
                  loading="eager"
                  decoding="async"
                  className={`w-full h-full object-cover rounded-full transition-transform duration-300 ${isActive ? "scale-105" : ""}`}
                />
              </div>

              {/* Sub-line Indicator */}
              {/* {isActive && (
                <div className="w-8 h-[2.5px] rounded-full bg-primary" />
              )} */}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CategoryNavigationTesting = ({ categoriesList = categories }: { categoriesList?: typeof categories }) => {
  const navigate = useNavigate();

  const handleCategoryClick = (catId: string, label: string) => {
    navigate("/tournamentPageStatic", { state: { fromUpcoming: true } });
  };

  return (
    <div className="relative overflow-hidden py-2">
      <div
        className="flex gap-3 w-max px-2 animate-slide-right hover:[animation-play-state:paused] will-change-transform"
        style={{ animationDuration: "60s" }}
      >
        {[...categoriesList, ...categoriesList, ...categoriesList].map((cat, index) => {
          const imageUrl = cat.image;

          return (
            <div
              key={`${cat.id}-${index}`}
              onClick={() => handleCategoryClick(cat.id, cat.label)}
              className="flex flex-col items-center cursor-pointer group transition-transform duration-300 active:scale-95 "
            >
              {/* Premium Image Card Container */}
              <div
                className="w-[110px] h-[110px] rounded-[2rem] p-1 flex items-center justify-center border-2 border-brand-yellow-100 bg-white/60 dark:bg-white/[0.02] backdrop-blur-[8px] transition-all duration-300 shadow-[0_4px_16px_rgba(255,202,32,0.15)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.25)] overflow-hidden group-hover:border-brand-yellow-100 group-hover:shadow-[0_6px_20px_rgba(255,202,32,0.25)]"
              >
                <img
                  src={imageUrl}
                  alt={cat.label}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover rounded-[1.75rem] transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              {/* Game Title Label */}
              {/* <span
                className="text-[10px] font-black uppercase tracking-wider transition-colors duration-300 mt-2 text-slate-700 dark:text-slate-300 group-hover:text-brand-gold-100 dark:group-hover:text-brand-yellow-100 text-start max-w-[95px] truncate"
              >
                {cat.label}
              </span> */}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CatAllIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <defs>
      <linearGradient id="cat-silver-all" x1="32" y1="12" x2="32" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="20%" stopColor="#F3F4F6" />
        <stop offset="60%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#374151" />
      </linearGradient>
      <linearGradient id="cat-gold-all" x1="0" y1="0" x2="0" y2="1" gradientTransform="rotate(45)">
        <stop offset="0%" stopColor="#FFE047" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="cat-stick-all" x1="0" y1="0" x2="0" y2="1" gradientTransform="rotate(90)">
        <stop offset="0%" stopColor="#4B5563" />
        <stop offset="100%" stopColor="#111827" />
      </linearGradient>
    </defs>

    {/* Main Controller Body with thick shadow outline */}
    <path
      d="M 18 12 Q 32 15 46 12 C 54 12 60 18 60 28 C 60 40 51 52 45 52 C 40 52 36 44 32 44 C 28 44 24 52 19 52 C 13 52 4 40 4 28 C 4 18 10 12 18 12 Z"
      fill="url(#cat-silver-all)"
      stroke="#000000"
      strokeWidth="4.5"
      strokeLinejoin="round"
    />

    {/* Specular Highlight Curve on Top */}
    <path
      d="M 18 14 Q 32 17 46 14 C 52 14 56 16 57 21 C 50 17 41 18 32 18 C 23 18 14 17 7 21 C 8 16 12 14 18 14 Z"
      fill="#FFFFFF"
      fillOpacity="0.45"
    />

    {/* Custom Gold Accent Grip Plates on Sides */}
    <path
      d="M 4 28 C 4 40 13 52 19 52 C 17 46 13 36 13 28 C 13 22 10 16 8 14 C 5 18 4 23 4 28 Z"
      fill="url(#cat-gold-all)"
      stroke="#000000"
      strokeWidth="1.5"
      opacity="0.85"
    />
    <path
      d="M 60 28 C 60 40 51 52 45 52 C 47 46 51 36 51 28 C 51 22 54 16 56 14 C 59 18 60 23 60 28 Z"
      fill="url(#cat-gold-all)"
      stroke="#000000"
      strokeWidth="1.5"
      opacity="0.85"
    />

    {/* D-Pad (Left side) centered at (15, 25) */}
    {/* Black shadow path for D-pad */}
    <path
      d="M 9 24 H 13 V 20 H 17 V 24 H 21 V 28 H 17 V 32 H 13 V 28 H 9 Z"
      fill="#000000"
      stroke="#000000"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    {/* Golden D-Pad fill */}
    <path
      d="M 9 24 H 13 V 20 H 17 V 24 H 21 V 28 H 17 V 32 H 13 V 28 H 9 Z"
      fill="url(#cat-gold-all)"
      stroke="#000000"
      strokeWidth="1"
      strokeLinejoin="round"
    />
    {/* Subtle D-Pad cross lines */}
    <path d="M 15 21 V 31 M 10 26 H 20" stroke="#B45309" strokeWidth="0.8" strokeLinecap="round" />

    {/* Action Buttons (Right side) centered at (48, 25) */}
    {/* Y Button (Top) */}
    <circle cx="48" cy="19" r="3.2" fill="#000000" />
    <circle cx="48" cy="18.5" r="2.5" fill="url(#cat-gold-all)" stroke="#000000" strokeWidth="0.5" />

    {/* X Button (Left) */}
    <circle cx="43.5" cy="24.5" r="3.2" fill="#000000" />
    <circle cx="43.5" cy="24.0" r="2.5" fill="url(#cat-gold-all)" stroke="#000000" strokeWidth="0.5" />

    {/* B Button (Right) */}
    <circle cx="52.5" cy="24.5" r="3.2" fill="#000000" />
    <circle cx="52.5" cy="24.0" r="2.5" fill="url(#cat-gold-all)" stroke="#000000" strokeWidth="0.5" />

    {/* A Button (Bottom) */}
    <circle cx="48" cy="30" r="3.2" fill="#000000" />
    <circle cx="48" cy="29.5" r="2.5" fill="url(#cat-gold-all)" stroke="#000000" strokeWidth="0.5" />

    {/* Left Analog Stick centered at (26, 39) */}
    <circle cx="26" cy="39" r="6.5" fill="#000000" />
    <circle cx="26" cy="39" r="5.5" fill="url(#cat-gold-all)" />
    <circle cx="26" cy="39" r="4.5" fill="url(#cat-stick-all)" stroke="#000000" strokeWidth="0.8" />
    <circle cx="26" cy="39" r="1.5" fill="#9CA3AF" />

    {/* Right Analog Stick centered at (38, 39) */}
    <circle cx="38" cy="39" r="6.5" fill="#000000" />
    <circle cx="38" cy="39" r="5.5" fill="url(#cat-gold-all)" />
    <circle cx="38" cy="39" r="4.5" fill="url(#cat-stick-all)" stroke="#000000" strokeWidth="0.8" />
    <circle cx="38" cy="39" r="1.5" fill="#9CA3AF" />

    {/* Start / Select Buttons */}
    <rect x="26.5" y="27.5" width="4" height="2" rx="1" fill="#000000" transform="rotate(-15 26.5 27.5)" />
    <rect x="26.5" y="27" width="4" height="1.8" rx="0.9" fill="url(#cat-gold-all)" transform="rotate(-15 26.5 27)" />

    <rect x="33.5" y="27.5" width="4" height="2" rx="1" fill="#000000" transform="rotate(-15 33.5 27.5)" />
    <rect x="33.5" y="27" width="4" height="1.8" rx="0.9" fill="url(#cat-gold-all)" transform="rotate(-15 33.5 27)" />

    {/* Glowing Center Logo Button at (32, 20) */}
    <circle cx="32" cy="20.5" r="4.2" fill="#000000" />
    <circle cx="32" cy="20" r="3.5" fill="url(#cat-gold-all)" />
    <polygon
      points="32,18.2 32.8,19.6 34.4,19.8 33.2,20.8 33.6,22.4 32,21.5 30.4,22.4 30.8,20.8 29.6,19.8 31.2,19.6"
      fill="#FFFFFF"
    />
  </svg>
)

const CatActionIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <defs>
      <linearGradient id="cat-silver-action" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="30%" stopColor="#E5E7EB" />
        <stop offset="70%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#4B5563" />
      </linearGradient>
      <linearGradient id="cat-gold-action" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <path d="M 38 6 L 18 34 H 30 L 22 58 L 46 28 H 32 Z" stroke="#000000" strokeWidth="5" strokeLinejoin="round" />
    <path d="M 38 6 L 18 34 H 30 L 22 58 L 46 28 H 32 Z" fill="url(#cat-silver-action)" stroke="#000000" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M 36 10 L 23 31 H 32 L 26 50 L 41 29 H 31 Z" fill="url(#cat-gold-action)" opacity="0.85" />
  </svg>
)

const CatShooterIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <defs>
      <linearGradient id="cat-silver-shooter" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="30%" stopColor="#E5E7EB" />
        <stop offset="70%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#4B5563" />
      </linearGradient>
      <linearGradient id="cat-gold-shooter" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="22" stroke="#000000" strokeWidth="4.5" />
    <circle cx="32" cy="32" r="22" fill="url(#cat-silver-shooter)" stroke="#000000" strokeWidth="2" />
    <circle cx="32" cy="32" r="14" stroke="#000000" strokeWidth="3" />
    <circle cx="32" cy="32" r="14" fill="#6B7280" stroke="#000000" strokeWidth="1.5" />
    <circle cx="32" cy="32" r="7" stroke="#000000" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="7" fill="url(#cat-gold-shooter)" stroke="#000000" strokeWidth="1.2" />
    <path d="M 32 6 V 16" stroke="#000000" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M 32 6 V 16" stroke="url(#cat-gold-shooter)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 32 48 V 58" stroke="#000000" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M 32 48 V 58" stroke="url(#cat-gold-shooter)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 6 32 H 16" stroke="#000000" strokeWidth="4.5" stroke-linecap="round" />
    <path d="M 6 32 H 16" stroke="url(#cat-gold-shooter)" stroke-width="2.5" stroke-linecap="round" />
    <path d="M 48 32 H 58" stroke="#000000" strokeWidth="4.5" stroke-linecap="round" />
    <path d="M 48 32 H 58" stroke="url(#cat-gold-shooter)" stroke-width="2.5" stroke-linecap="round" />
  </svg>
)

const CatMobaIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <defs>
      <linearGradient id="cat-silver-moba" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="50%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#374151" />
      </linearGradient>
      <linearGradient id="cat-gold-moba" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(45)">
        <stop offset="0%" stopColor="#FFE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <path d="M 46 12 L 48 18 L 22 44 L 18 40 Z" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
    <path d="M 46 12 L 48 18 L 22 44 L 18 40 Z" fill="url(#cat-silver-moba)" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M 16 46 L 24 38" stroke="#000000" strokeWidth="6" strokeLinecap="round" />
    <path d="M 16 46 L 24 38" stroke="url(#cat-gold-moba)" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M 17 45 L 11 51" stroke="#000000" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M 17 45 L 11 51" stroke="#4B5563" stroke-width="2.5" stroke-linecap="round" />
    <circle cx="10.5" cy="51.5" r="3" fill="url(#cat-gold-moba)" stroke="#000000" strokeWidth="1.5" />
    <path d="M 18 12 L 46 40 L 42 44 L 16 18 Z" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
    <path d="M 18 12 L 46 40 L 42 44 L 16 18 Z" fill="url(#cat-silver-moba)" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M 48 46 L 40 38" stroke="#000000" strokeWidth="6" strokeLinecap="round" />
    <path d="M 48 46 L 40 38" stroke="url(#cat-gold-moba)" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M 47 45 L 53 51" stroke="#000000" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M 47 45 L 53 51" stroke="#4B5563" stroke-width="2.5" stroke-linecap="round" />
    <circle cx="53.5" cy="51.5" r="3" fill="url(#cat-gold-moba)" stroke="#000000" strokeWidth="1.5" />
  </svg>
)

const CatRacingIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <defs>
      <linearGradient id="cat-silver-racing" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="30%" stopColor="#E5E7EB" />
        <stop offset="70%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#4B5563" />
      </linearGradient>
      <linearGradient id="cat-gold-racing" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="22" stroke="#000000" strokeWidth="6.5" />
    <circle cx="32" cy="32" r="22" fill="url(#cat-silver-racing)" stroke="#000000" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="16" fill="#111827" stroke="#000000" strokeWidth="2.5" />
    <path d="M 12 32 H 24" stroke="#000000" strokeWidth="5" />
    <path d="M 12 32 H 24" stroke="url(#cat-silver-racing)" strokeWidth="2" />
    <path d="M 40 32 H 52" stroke="#000000" stroke-width="5" />
    <path d="M 40 32 H 52" stroke="url(#cat-silver-racing)" strokeWidth="2" />
    <path d="M 32 40 V 52" stroke="#000000" stroke-width="5" />
    <path d="M 32 40 V 52" stroke="url(#cat-silver-racing)" stroke-width="2" />
    <circle cx="32" cy="32" r="6" stroke="#000000" strokeWidth="3" />
    <circle cx="32" cy="32" r="6" fill="url(#cat-gold-racing)" stroke="#000000" strokeWidth="1.2" />
  </svg>
)

const CatAdventureIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <defs>
      <linearGradient id="cat-silver-adventure" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="30%" stopColor="#E5E7EB" />
        <stop offset="70%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#4B5563" />
      </linearGradient>
      <linearGradient id="cat-gold-adventure" x1="32" y1="14" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="22" stroke="#000000" strokeWidth="5" />
    <circle cx="32" cy="32" r="22" fill="url(#cat-silver-adventure)" stroke="#000000" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="18" fill="#1F2937" stroke="#000000" strokeWidth="2" />
    <path d="M 32 16 V 19" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
    <path d="M 32 45 V 48" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
    <path d="M 16 32 H 19" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
    <path d="M 45 32 H 48" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
    <path d="M 32 14 L 36 32 L 32 29 Z" fill="url(#cat-gold-adventure)" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M 32 14 L 28 32 L 32 29 Z" fill="#D97706" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M 32 50 L 36 32 L 32 35 Z" fill="#E5E7EB" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M 32 50 L 28 32 L 32 35 Z" fill="#9CA3AF" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="32" cy="32" r="3.5" fill="#FFE047" stroke="#000000" strokeWidth="2" />
  </svg>
)

const CatSportsIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <defs>
      <linearGradient id="cat-silver-sports" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="30%" stopColor="#E5E7EB" />
        <stop offset="70%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#4B5563" />
      </linearGradient>
      <linearGradient id="cat-gold-sports" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <path d="M 16 48 L 44 20 L 48 24 L 20 52 Z" stroke="#000000" strokeWidth="5" strokeLinejoin="round" />
    <path d="M 12 52 L 16 48" stroke="#000000" strokeWidth="6" strokeLinecap="round" />
    <path d="M 16 48 L 44 20 L 48 24 L 20 52 Z" fill="url(#cat-silver-sports)" stroke="#000000" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M 12 52 L 16 48" stroke="url(#cat-gold-sports)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="46" cy="46" r="8" stroke="#000000" strokeWidth="5" />
    <circle cx="46" cy="46" r="8" fill="url(#cat-gold-sports)" stroke="#000000" strokeWidth="2.5" />
  </svg>
);

const CatArcadeIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <defs>
      <linearGradient id="cat-silver-arcade" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="30%" stopColor="#E5E7EB" />
        <stop offset="70%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#4B5563" />
      </linearGradient>
      <linearGradient id="cat-gold-arcade" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <path d="M 14 46 L 50 46 L 46 54 L 18 54 Z" stroke="#000000" strokeWidth="5" strokeLinejoin="round" />
    <path d="M 14 46 L 50 46 L 46 54 L 18 54 Z" fill="url(#cat-silver-arcade)" stroke="#000000" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M 32 46 V 26" stroke="#000000" strokeWidth="6" strokeLinecap="round" />
    <path d="M 32 46 V 26" stroke="url(#cat-silver-arcade)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="32" cy="20" r="9" stroke="#000000" strokeWidth="5" />
    <circle cx="32" cy="20" r="9" fill="url(#cat-gold-arcade)" stroke="#000000" strokeWidth="2.5" />
  </svg>
);

const CatPuzzleIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <defs>
      <linearGradient id="cat-silver-puzzle" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="30%" stopColor="#E5E7EB" />
        <stop offset="70%" stopColor="#9CA3AF" />
        <stop offset="100%" stopColor="#4B5563" />
      </linearGradient>
      <linearGradient id="cat-gold-puzzle" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <path d="M 18 18 H 28 C 28 22, 36 22, 36 18 H 46 V 28 C 42 28, 42 36, 46 36 V 46 H 36 C 36 42, 28 42, 28 46 H 18 V 36 C 22 36, 22 28, 18 28 Z" stroke="#000000" strokeWidth="5" strokeLinejoin="round" />
    <path d="M 18 18 H 28 C 28 22, 36 22, 36 18 H 46 V 28 C 42 28, 42 36, 46 36 V 46 H 36 C 36 42, 28 42, 28 46 H 18 V 36 C 22 36, 22 28, 18 28 Z" fill="url(#cat-silver-puzzle)" stroke="#000000" strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx="32" cy="32" r="5" fill="url(#cat-gold-puzzle)" stroke="#000000" strokeWidth="1.5" />
  </svg>
);

const getCategoryIcon = (id: string, className?: string) => {
  switch (id) {
    case "all":
      return <CatAllIcon className={className} />;
    case "action":
      return <CatActionIcon className={className} />;
    case "shooter":
      return <CatShooterIcon className={className} />;
    case "moba":
      return <CatMobaIcon className={className} />;
    case "racing":
      return <CatRacingIcon className={className} />;
    case "adventure":
      return <CatAdventureIcon className={className} />;
    case "sports":
      return <CatSportsIcon className={className} />;
    case "arcade":
      return <CatArcadeIcon className={className} />;
    case "puzzle":
      return <CatPuzzleIcon className={className} />;
    default:
      return <CatAllIcon className={className} />;
  }
};

const categoryNavIcons = [
  { id: "all", label: "All" },
  { id: "action", label: "Action" },
  { id: "shooter", label: "Shooter" },
  { id: "moba", label: "Moba" },
  { id: "racing", label: "Racing" },
  { id: "adventure", label: "Adventure" },
  { id: "sports", label: "Sports" },
  { id: "arcade", label: "Arcade" },
  { id: "puzzle", label: "Puzzle" },
];

const CategoryNavigationIcon = () => {
  const navigate = useNavigate();

  const handleCategoryClick = (catId: string, label: string) => {
    navigate("/games", {
      state: {
        selectedCategory: catId,
        categoryName: label,
        scrollToCategory: label,
      },
    });
  };

  return (
    <div className="relative overflow-hidden py-1">
      <div
        className="flex gap-4 w-max px-2 animate-slide-right hover:[animation-play-state:paused] will-change-transform"
        style={{ animationDuration: "25s" }}
      >
        {[...categoryNavIcons, ...categoryNavIcons].map((cat, index) => {
          return (
            <div
              key={`${cat.id}-${index}`}
              onClick={() => handleCategoryClick(cat.id, cat.label)}
              className="flex flex-col items-center gap-1 cursor-pointer transition-transform duration-200 active:scale-95"
            >
              {/* Solid Yellow Square Container */}
              <div
                className="w-[64px] h-[64px] rounded-lg flex items-center justify-center border-2 transition-transform duration-300 bg-brand-yellow-100 border-brand-black-100 dark:border-white shadow-[0_6px_15px_rgba(255,202,32,0.25)] hover:scale-105"
              >
                {getCategoryIcon(cat.id, "w-12 h-12 transition-transform duration-300")}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ─── Recent Results ─────────────────────────────────────────────────────── */

interface ResultItem {
  id: string;
  gameName: string;
  gameImage: string;
  rank: number;
  totalPlayers: number;
  coins: number;
  status: "WON" | "COMPLETED" | "ELIMINATED";
  date: string;
}

const mockResults: ResultItem[] = [
  {
    id: "1",
    gameName: "Battle Legends Cup",
    gameImage: "/assets/images/img/playimg.jpg",
    rank: 1,
    totalPlayers: 100,
    coins: 5000,
    status: "WON",
    date: "12 May",
  },
  {
    id: "2",
    gameName: "Shadow Arena",
    gameImage: "/assets/images/img/playimg.jpg",
    rank: 3,
    totalPlayers: 50,
    coins: 2000,
    status: "COMPLETED",
    date: "12 May",
  },
  {
    id: "3",
    gameName: "Death Squad Cup",
    gameImage: "/assets/images/img/playimg.jpg",
    rank: 12,
    totalPlayers: 60,
    coins: 2500,
    status: "ELIMINATED",
    date: "11 May",
  },
];

const RecentResults: React.FC = () => {
  const getStatusBadge = (status: ResultItem["status"]) => {
    switch (status) {
      case "WON":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400">
            Won
          </span>
        );
      case "COMPLETED":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400">
            Completed
          </span>
        );
      case "ELIMINATED":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400">
            Eliminated
          </span>
        );
    }
  };

  return (
    <div className="space-y-2">
      {mockResults.map((result) => (
        <div
          key={result.id}
          className="flex items-center justify-between p-2 rounded-xl bg-card/70 dark:bg-card/40 border border-border/50 transition-all hover:bg-card dark:hover:bg-card/65 shadow-sm"
        >
          {/* Left: Image & Info */}
          <div className="flex items-center gap-3">
            <img
              src={result.gameImage}
              alt={result.gameName}
              className="w-11 h-9 rounded-lg object-cover border border-border/80"
            />
            <div className="flex flex-col">
              <span className="text-[11.5px] font-bold text-foreground leading-tight">
                {result.gameName}
              </span>
              <div className="flex items-center gap-1 text-[9.5px] text-muted-foreground mt-0.5 font-medium">
                <Calendar className="w-3 h-3 text-muted-foreground" />
                <span>{result.date}</span>
              </div>
            </div>
          </div>

          {/* Right: Rank, Coins, Badge */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs font-black text-primary">
                #{result.rank}
              </span>
              <span className="text-[9.5px] text-muted-foreground font-bold ml-[1px]">
                /{result.totalPlayers}
              </span>
            </div>

            <div className="flex items-center gap-1 text-[11px] font-extrabold text-foreground dark:text-amber-400">
              <img
                src="/assets/images/img/gold-coin.png"
                alt="coin"
                className="w-3.5 h-3.5 object-contain"
              />
              <span>{result.coins.toLocaleString()}</span>
            </div>

            {getStatusBadge(result.status)}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ─── Home Section Wrappers (Isolate 1s countdown re-renders) ────────────── */

const CountdownPill: React.FC<{ countdown: string }> = ({ countdown }) => {
  if (!countdown) return null;
  return (
    <div className="theme-pill-badge flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold tracking-tight shadow-sm whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" />
      {countdown.includes(":") ? (
        <span className="flex items-center gap-[2px]">
          {countdown.split(":").map((part, idx, arr) => (
            <span key={idx} className="flex items-center gap-[2px]">
              <span>{part}</span>
              {idx < arr.length - 1 && <span className="opacity-40">:</span>}
            </span>
          ))}
        </span>
      ) : (
        <span>{countdown}</span>
      )}
    </div>
  );
};

const VipTournamentSection: React.FC<{
  heroGames: any[];
  onTournamentClick: (tournament: any, extraState?: any) => void;
}> = memo(({ heroGames, onTournamentClick }) => {
  const [vipCountdown, setVipCountdown] = useState("");
  return (
    <Section>
      <SectionHeader
        title="VIP Tournament"
        icon={<Trophy size={15} className="text-brand-gold-100 dark:text-brand-yellow-100 fill-brand-gold-100/10 dark:fill-brand-yellow-100/10" />}
        accent="purple"
        extra={<CountdownPill countdown={vipCountdown} />}
      />
      <HeroSliderTwoNewTesting
        heroGames={heroGames}
        onCountdownChange={setVipCountdown}
        onTournamentClick={onTournamentClick}
      />
    </Section>
  );
});

const PremiumZoneSection: React.FC<{
  premiumZoneTournaments: any[];
  showNewPremiumZone: boolean;
  onTournamentClick: (tournament: any, extraState?: any) => void;
}> = memo(({ premiumZoneTournaments, showNewPremiumZone, onTournamentClick }) => {
  const [premiumCountdown, setPremiumCountdown] = useState("");
  return (
    <Section>
      <SectionHeader
        title="Jazz Premium zone"
        icon={<Star size={15} className="text-brand-gold-100 dark:text-brand-yellow-100 fill-brand-gold-100/10 dark:fill-brand-yellow-100/10" />}
        accent="purple"
        extra={<CountdownPill countdown={premiumCountdown} />}
      />
      <Suspense fallback={<SkeletonPulse className="h-56 w-full rounded-2xl" />}>
        {showNewPremiumZone ? (
          <JazzPremiumZoneNew
            premiumZoneTournaments={premiumZoneTournaments}
            onCountdownChange={setPremiumCountdown}
            onTournamentClick={onTournamentClick}
          />
        ) : (
          <JazzPremiumZone
            premiumZoneTournaments={premiumZoneTournaments}
            onCountdownChange={setPremiumCountdown}
            onTournamentClick={onTournamentClick}
          />
        )}
      </Suspense>
    </Section>
  );
});

/* ─── Home ────────────────────────────────────────────────────────────────── */

const Home = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [showPopupBanner, setShowPopupBanner] = useState(false);
  const [showSpinWheelPopup, setShowSpinWheelPopup] = useState(false);
  const [showLowBalancePopup, setShowLowBalancePopup] = useState(false);
  const [showDailyLoginPopup, setShowDailyLoginPopup] = useState(false);
  const [waitingSpinCheck, setWaitingSpinCheck] = useState(false);
  const [showSpinUsedPopup, setShowSpinUsedPopup] = useState(false);
  const [spinUsedMessage, setSpinUsedMessage] = useState("");
  const showNewPremiumZone = useMemo(() => Math.random() < 0.5, []);

  const { spinWinInfo, spinJSON, infoStatus, jsonStatus } = useAppSelector((state) => state.jazzSpinWin);
  const hasInitializedWelcomeRef = useRef(false);

  const isEligibleForTodaySpin = useMemo(
    () => resolveSpinEligibility(spinWinInfo).eligible,
    [spinWinInfo]
  );

  const handleTournamentClick = useCallback((tournament: any, extraState: any = {}) => {
    const tournamentId = tournament?.tournament_id || tournament?.id;
    if (tournamentId) {
      dispatch(fetchJazzLiveTournamentThunk(tournamentId));
    }
    navigate("/tournamentPageStatic", {
      state: {
        tournament_id: tournamentId,
        bannerImage: tournament?.tournament_game_image || tournament?.game_image || tournament?.image,
        gameTitle: tournament?.tournament_name || tournament?.game_name || tournament?.name,
        ...extraState,
      },
    });
  }, [dispatch, navigate]);

  useEffect(() => {
    if (hasInitializedWelcomeRef.current) return;
    hasInitializedWelcomeRef.current = true;

    const hasShownWelcome = sessionStorage.getItem("hasShownWelcomePopups");
    if (!hasShownWelcome) {
      setShowPopupBanner(true);
      if (!spinWinInfo && infoStatus === "idle") {
        dispatch(fetchJazzSpinWinInfoThunk());
      }
      if (!spinJSON && jsonStatus === "idle") {
        dispatch(fetchJazzSpinJSONThunk());
      }
    } else if (!spinWinInfo && infoStatus === "idle") {
      dispatch(fetchJazzSpinWinInfoThunk());
    }
  }, [dispatch]);

  useEffect(() => {
    if (!waitingSpinCheck) return;
    if (infoStatus === "loading" || infoStatus === "idle") return;

    setWaitingSpinCheck(false);
    const hasShownSpinPopup = sessionStorage.getItem("hasShownSpinWheelPopup");
    if (!hasShownSpinPopup && isEligibleForTodaySpin) {
      sessionStorage.setItem("hasShownSpinWheelPopup", "true");
      sessionStorage.setItem("hasShownWelcomePopups", "true");
      setShowSpinWheelPopup(true);
    } else {
      sessionStorage.setItem("hasShownWelcomePopups", "true");
      setShowLowBalancePopup(true);
    }
  }, [waitingSpinCheck, infoStatus, isEligibleForTodaySpin]);

  useEffect(() => {
    const savedLastClaim = sessionStorage.getItem("gamenow_daily_last_claim_date");
    const todayStr = new Date().toDateString();
    if (savedLastClaim !== todayStr) {
      const timer = setTimeout(() => {
        setShowDailyLoginPopup(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const {
    data: jazzHomePageData,
    status: homeStatus,
    instantGames: jazzInstantGamesData,
    instantGamesStatus,
  } = useAppSelector((state) => state.jazzHome);

  // useEffect(() => {
  //   const testId = sessionStorage.getItem("testId") || localStorage.getItem("userId") || "Mg==";
  //   if (homeStatus === "idle") {
  //     dispatch(fetchJazzHomeDataThunk(testId));
  //   }
  //   if (!jazzInstantGamesData && instantGamesStatus === "idle") {
  //     dispatch(fetchJazzInstantGamesThunk());
  //   }
  // }, [dispatch, homeStatus, jazzInstantGamesData, instantGamesStatus]);

  const freegames =
    jazzHomePageData?.current_free_games?.map((game: any) => ({
      ...game,
      fg_game_name: jazzHomePageData?.game_names?.[game.fg_game_id] || "",
    })) || null;

  const heroGames =
    jazzHomePageData?.heroTournaments && jazzHomePageData.heroTournaments.length > 0
      ? jazzHomePageData.heroTournaments
      : [];

  const dailyTournaments =
    jazzHomePageData?.dailyTournaments && jazzHomePageData.dailyTournaments.length > 0
      ? jazzHomePageData.dailyTournaments
      : [];

  const weeklyTournaments =
    jazzHomePageData?.weeklyTournaments && jazzHomePageData.weeklyTournaments.length > 0
      ? jazzHomePageData.weeklyTournaments
      : [];

  const upcomingTournaments =
    jazzHomePageData?.upcomingTournaments && jazzHomePageData.upcomingTournaments.length > 0
      ? jazzHomePageData.upcomingTournaments
      : [];

  const premiumZoneTournaments =
    jazzHomePageData?.premiumZoneTournaments && jazzHomePageData.premiumZoneTournaments.length > 0
      ? jazzHomePageData.premiumZoneTournaments
      : [];

  const shuffledSections = useMemo(() => {
    const sections: { id: string; element: React.ReactNode }[] = [];

    // 1. Weekly Tournaments
    sections.push({
      id: "testing2",
      element: (
        <Section key="testing2">
          <SectionHeader
            title="Weekly Tournaments"
            icon={<Clock size={15} className="text-brand-gold-100 dark:text-brand-yellow-100" />}
            accent="purple"
          />
          <WeeklyTournamentTestingV2
            weeklyTournaments={weeklyTournaments}
            onTournamentClick={handleTournamentClick}
          />
        </Section>
      )
    });

    // 2. Daily Tournaments
    sections.push({
      id: "testing1",
      element: (
        <Section key="testing1">
          <SectionHeader
            title="Daily Tournaments"
            icon={<Clock size={15} className="text-brand-gold-100 dark:text-brand-yellow-100" />}
            accent="purple"
          />
          <DailyTournamentMixedTesting
            dailyTournaments={dailyTournaments}
            onTournamentClick={handleTournamentClick}
          />
        </Section>
      )
    });

    // 3. Trending Games
    sections.push({
      id: "trending",
      element: (
        <Section key="trending">
          <SectionHeader
            title="Trending Games"
            icon={<Star size={15} className="text-brand-gold-100 dark:text-brand-yellow-100 fill-brand-gold-100/10 dark:fill-brand-yellow-100/10" />}
          />
          <CategoryNavigationIcon />
        </Section>
      )
    });

    // 4. Spin and Win
    sections.push({
      id: "spinwin",
      element: (
        <Section key="spinwin">
          <SectionHeader
            title="Spin and Win"
            icon={<Trophy size={15} className="text-brand-gold-100 dark:text-brand-yellow-100 fill-brand-gold-100/10 dark:fill-brand-yellow-100/10" />}
          />
          <SpinWinBanner
            onSpinAlreadyUsed={(msg) => {
              setSpinUsedMessage(msg);
              setShowSpinUsedPopup(true);
            }}
          />
        </Section>
      )
    });

    // 5. Upcoming Tournaments
    if (upcomingTournaments.length > 0) {
      sections.push({
        id: "upcoming",
        element: (
          <Section key="upcoming">
            <SectionHeader
              title="Upcoming Tournaments"
              icon={<Clock size={15} className="text-brand-gold-100 dark:text-brand-yellow-100" />}
              accent="purple"
            />
            <UpcomingTournaments
              upcomingTournaments={upcomingTournaments}
              onTournamentClick={handleTournamentClick}
            />
          </Section>
        )
      });
    }

    // 6. Target Challenge Zone
    sections.push({
      id: "targetzone",
      element: (
        <Section key="targetzone">
          <SectionHeader
            title="Target Challenge Zone"
            icon={<Target size={15} className="text-brand-gold-100 dark:text-brand-yellow-100 fill-brand-gold-100/10 dark:fill-brand-yellow-100/10" />}
          />
          <TargetChallengeZone />
        </Section>
      )
    });

    // 7. Daily Login Bonus Banner
    // sections.push({
    //   id: "dailybonus",
    //   element: (
    //     <Section key="dailybonus">
    //       <SectionHeader
    //         title="Daily Login Rewards"
    //         icon={<Gift size={15} className="text-brand-gold-100 dark:text-brand-yellow-100 fill-brand-gold-100/10 dark:fill-brand-yellow-100/10" />}
    //       />
    //       <DailyLoginBannerCard onClick={() => setShowDailyLoginPopup(true)} />
    //     </Section>
    //   )
    // });

    return sections;
  }, [dailyTournaments, weeklyTournaments, upcomingTournaments]);

  return (
    <>
      {/* ── Global background ── */}
      <div className="theme-page min-h-screen pb-8">
        {/* Ambient top glow */}
        <div
          className="theme-ambient-glow pointer-events-none fixed inset-x-0 top-0 h-96 z-0"
        />

        <TopBarUpdatedNew />

        <div className="relative z-10">
          <div className="px-1 pt-1 space-y-4">
            {/* VIP Tournament */}
            <VipTournamentSection
              heroGames={heroGames}
              onTournamentClick={handleTournamentClick}
            />

            {/* Jazz Premium zone */}
            <PremiumZoneSection
              premiumZoneTournaments={premiumZoneTournaments}
              showNewPremiumZone={showNewPremiumZone}
              onTournamentClick={handleTournamentClick}
            />

            {shuffledSections.map((item) => item.element)}
          </div>
        </div>
      </div>

      <BottomNavBarNew />
      {showDailyLoginPopup && (
        <Suspense fallback={null}>
          <DailyLoginBonusPopupOld
            isOpen={showDailyLoginPopup}
            onClose={() => setShowDailyLoginPopup(false)}
          />
        </Suspense>
      )}

      {/* 1st: Popup Banner */}
      {showPopupBanner && (
        <Suspense fallback={null}>
          <PopupBannerUpdated
            onClose={() => {
              setShowPopupBanner(false);
              const hasShownSpinPopup = sessionStorage.getItem("hasShownSpinWheelPopup");
              if (hasShownSpinPopup) {
                sessionStorage.setItem("hasShownWelcomePopups", "true");
                setShowLowBalancePopup(true);
                return;
              }
              if (infoStatus === "loading" || infoStatus === "idle") {
                setWaitingSpinCheck(true);
              } else if (isEligibleForTodaySpin) {
                sessionStorage.setItem("hasShownSpinWheelPopup", "true");
                sessionStorage.setItem("hasShownWelcomePopups", "true");
                setShowSpinWheelPopup(true);
              } else {
                sessionStorage.setItem("hasShownWelcomePopups", "true");
                setShowLowBalancePopup(true);
              }
            }}
          />
        </Suspense>
      )}

      {/* 2nd: Redeem Spin Wheel Popup */}
      {showSpinWheelPopup && (
        <Suspense fallback={null}>
          <PopupSpinWheel
            isShow={showSpinWheelPopup}
            onClose={() => {
              setShowSpinWheelPopup(false);
              setShowLowBalancePopup(true);
              sessionStorage.setItem("hasShownSpinWheelPopup", "true");
              sessionStorage.setItem("hasShownWelcomePopups", "true");
            }}
          />
        </Suspense>
      )}

      {/* 3rd: Low Balance Popup */}
      {/* <LowBalancePopup
        visible={showLowBalancePopup}
        onClose={() => setShowLowBalancePopup(false)}
      /> */}

      {/* Spin Already Used Today Popup */}
      {showSpinUsedPopup && (
        <Suspense fallback={null}>
          <SpinUsedPopup
            isOpen={showSpinUsedPopup}
            message={spinUsedMessage}
            onClose={() => setShowSpinUsedPopup(false)}
          />
        </Suspense>
      )}
    </>
  );
};

export default Home;