import React, { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { fetchJazzLiveTournamentThunk } from "@/features/jazzTournament/jazzTournamentSlice";
import { fetchJazzSpinWinInfoThunk, fetchJazzSpinJSONThunk } from "@/features/jazzSpinWin/jazzSpinWinSlice";
import { fetchJazzPlayerTargetsThunk } from "@/features/jazzTarget/jazzTargetSlice";
import { Link, useNavigate } from "react-router-dom";
import { Trophy, Star, Target, Clock } from "lucide-react";
import TargetChallengeZone from "./TargetChallengeZone";
import DailyTournamentMixedTesting from "./DailyTournamentMixedTesting";
import WeeklyTournamentTestingV2 from "./WeeklyTournamentTestingV2";
import UpcomingTournaments from "./UpcomingTournaments";
import { TopBarUpdatedNew } from "@/components/TopBarUpdatedNew";
import { BottomNavBarNew } from "@/components/BottomNavBarNew";
import HeroSliderTwoNewTesting from "./HeroSliderTwoNewTesting";

const PopupBannerUpdated = lazy(() => import("@/components/PopupBannerUpdated"));
const PopupSpinWheel = lazy(() => import("@/components/PopupSpinWheel"));
const SpinUsedPopup = lazy(() => import("@/components/SpinUsedPopup"));
const JazzPremiumZone = lazy(() => import("./JazzPremiumZone"));
const JazzPremiumZoneNew = lazy(() => import("./JazzPremiumZoneNew"));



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
  if (!heroGames || heroGames.length === 0) return null;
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
  if (!premiumZoneTournaments || premiumZoneTournaments.length === 0) return null;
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

const SESSION_PREMIUM_ZONE_KEY = "jazz_premium_zone_variant";
const SHOW_NEW_PREMIUM_ZONE_FALLBACK = Math.random() < 0.5;

const getSessionPremiumZoneVariant = (): boolean => {
  try {
    const stored = sessionStorage.getItem(SESSION_PREMIUM_ZONE_KEY);
    if (stored === "new") return true;
    if (stored === "legacy") return false;
    const isNew = Math.random() < 0.5;
    sessionStorage.setItem(SESSION_PREMIUM_ZONE_KEY, isNew ? "new" : "legacy");
    return isNew;
  } catch {
    return SHOW_NEW_PREMIUM_ZONE_FALLBACK;
  }
};

const SESSION_SHOW_NEW_PREMIUM_ZONE = getSessionPremiumZoneVariant();

/* ─── Home ────────────────────────────────────────────────────────────────── */

const Home = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [showPopupBanner, setShowPopupBanner] = useState(false);
  const [showSpinWheelPopup, setShowSpinWheelPopup] = useState(false);
  const [waitingSpinCheck, setWaitingSpinCheck] = useState(false);
  const [showSpinUsedPopup, setShowSpinUsedPopup] = useState(false);
  const [spinUsedMessage, setSpinUsedMessage] = useState("");
  const showNewPremiumZone = SESSION_SHOW_NEW_PREMIUM_ZONE;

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
    }
  }, [waitingSpinCheck, infoStatus, isEligibleForTodaySpin]);

  const { data: jazzHomePageData } = useAppSelector((state) => state.jazzHome);

  const { playerTargetsData, targetsStatus } = useAppSelector((state) => state.jazzTarget);

  useEffect(() => {
    if (targetsStatus === "idle") {
      dispatch(fetchJazzPlayerTargetsThunk());
    }
  }, [dispatch, targetsStatus]);

  const targetGames = useMemo(
    () => (Array.isArray(playerTargetsData?.userTargets) ? playerTargetsData.userTargets : []),
    [playerTargetsData]
  );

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
    if (weeklyTournaments.length > 0) {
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
    }

    // 2. Daily Tournaments
    if (dailyTournaments.length > 0) {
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
    }

    // 3. Trending Games
    if (categoryNavIcons.length > 0) {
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
    }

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
    if (targetGames.length > 0) {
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
    }

    return sections;
  }, [dailyTournaments, weeklyTournaments, upcomingTournaments, targetGames.length, handleTournamentClick]);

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

      {/* 1st: Popup Banner */}
      {showPopupBanner && (
        <Suspense fallback={null}>
          <PopupBannerUpdated
            onClose={() => {
              setShowPopupBanner(false);
              const hasShownSpinPopup = sessionStorage.getItem("hasShownSpinWheelPopup");
              if (hasShownSpinPopup) {
                sessionStorage.setItem("hasShownWelcomePopups", "true");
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
              sessionStorage.setItem("hasShownSpinWheelPopup", "true");
              sessionStorage.setItem("hasShownWelcomePopups", "true");
            }}
          />
        </Suspense>
      )}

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