import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, UserPlus } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { fetchJazzTournamentLeaderboardThunk } from "@/features/jazzTournament/jazzTournamentSlice";
import { BottomNavBar } from "./BottomNavBar";
import { BottomNavBarNew } from "./BottomNavBarNew";
import { resolveUserAvatar } from "@/utils/userUtils";

// --- Player Interface ---
interface Player {
  rank: number;
  msisdn: string;
  score: number;
  avatarUrl: string;
  avatarBg?: string;
  isCurrentUser?: boolean;
}

const DEFAULT_PLAYERS: Player[] = [
  { rank: 1, msisdn: "908xxxx890", score: 96239, avatarUrl: "/assets/users/1.png", avatarBg: "from-[#DFA208] to-[#191919]" },
  { rank: 2, msisdn: "923xxxx456", score: 84787, avatarUrl: "/assets/users/2.png", avatarBg: "from-[#3D3D3D] to-[#191919]" },
  { rank: 3, msisdn: "912xxxx789", score: 82139, avatarUrl: "/assets/users/3.png", avatarBg: "from-[#2B2B2B] to-[#191919]" },
  { rank: 4, msisdn: "987xxxx321", score: 80857, avatarUrl: "/assets/users/4.png", avatarBg: "from-[#3D3D3D] to-[#2B2B2B]" },
  { rank: 5, msisdn: "955xxxx111", score: 76128, avatarUrl: "/assets/users/5.png", avatarBg: "from-[#3D3D3D] to-[#2B2B2B]" },
  { rank: 6, msisdn: "955xxxx822", score: 71667, avatarUrl: "/assets/users/12.png", avatarBg: "from-[#2B2B2B] to-[#191919]" },
  { rank: 7, msisdn: "922xxxx999", score: 68439, avatarUrl: "/assets/users/7.png", avatarBg: "from-[#3D3D3D] to-[#2B2B2B]" },
  { rank: 8, msisdn: "931xxxx222", score: 66981, avatarUrl: "/assets/users/8.png", avatarBg: "from-[#2B2B2B] to-[#191919]" },
  { rank: 9, msisdn: "944xxxx888", score: 50546, avatarUrl: "/assets/users/9.png", avatarBg: "from-[#3D3D3D] to-[#2B2B2B]" },
  { rank: 10, msisdn: "966xxxx555", score: 43210, avatarUrl: "/assets/users/10.png", avatarBg: "from-[#2B2B2B] to-[#191919]" },
];

const formatScore = (num: number) => num.toLocaleString();

const maskPhone = (phone?: string, name?: string) => {
  if (name && name.trim()) return name.trim();
  if (!phone) return "Player";
  const str = String(phone);
  if (str.includes("x") || str.includes("X")) return str;
  const trimmed = str.startsWith("+") ? str.slice(1) : str;
  if (trimmed.length >= 7) {
    return `${trimmed.slice(0, 3)}xxxx${trimmed.slice(-3)}`;
  }
  return str;
};

const getAvatarUrl = (userImage?: string, index: number = 0) => {
  if (!userImage) return `/assets/users/${(index % 12) + 1}.png`;
  const cleaned = String(userImage).replace(/\\/g, "").trim();
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://") || cleaned.startsWith("/")) {
    return cleaned;
  }
  return `/assets/users/${cleaned}`;
};

// --- Custom Laurel Badge Component with centered rank number/text ---
const LaurelBadge: React.FC<{ rankText: string; color?: string; size?: number; isDark?: boolean }> = ({ rankText, color, size = 60, isDark = true }) => {
  const numberPart = rankText.replace(/[a-z]/g, "");
  const textPart = rankText.replace(/[0-9]/g, "").toUpperCase();

  return (
    <div className="relative flex items-center justify-center select-none" style={{ width: size, height: size }}>
      {/* Laurel Wreath Leaves Image */}
      <img
        src="/assets/images/laurel_leaf.png"
        alt="laurel leaf"
        className="w-full h-full object-contain absolute inset-0"
      />
      {/* Rank text centered in the space */}
      <div className={`font-black z-10 select-none flex flex-col items-center justify-center leading-none ${isDark ? "text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)]" : "text-slate-800"}`} style={{ transform: "translateY(-4%)" }}>
        <span className={`${textPart ? "text-[16px] sm:text-[18px]" : "text-[14px] sm:text-[16px]"} font-black`}>{numberPart}</span>
        {textPart && (
          <span className="text-[7.5px] font-black tracking-widest uppercase mt-[1px]">{textPart}</span>
        )}
      </div>
    </div>
  );
};

export const LeaderboardJazzStatic: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const [isDarkTheme, setIsDarkTheme] = useState(true);

  const { leaderboard, leaderboardStatus, liveTournament } = useAppSelector(
    (state) => state.jazzTournament
  );
  const { profileInfo } = useAppSelector((state) => state.jazzProfile);
  const { data: jazzHomeData } = useAppSelector((state) => state.jazzHome);
  const profileUser = (profileInfo as any)?.userInfo || (jazzHomeData as any)?.userInfo;
  const avatar = resolveUserAvatar(profileInfo, jazzHomeData);

  const stateData = location.state as {
    tournament_id?: any;
    game?: any;
    gameTitle?: string;
    bannerImage?: string;
  } | null;

  const tournament_id =
    stateData?.tournament_id ||
    stateData?.game ||
    liveTournament?.tournamentInfo?.tournament_id ||
    liveTournament?.tournament_id;

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setIsDarkTheme(isDark);

    const observer = new MutationObserver(() => {
      setIsDarkTheme(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // Dispatch fetch if tournament_id is present and leaderboard is not loaded yet
  useEffect(() => {
    if (tournament_id) {
      if (!leaderboard && leaderboardStatus === "idle") {
        dispatch(fetchJazzTournamentLeaderboardThunk(tournament_id));
      }
    }
  }, [tournament_id, leaderboard, leaderboardStatus, dispatch]);

  const currentUserId = profileUser?.user_id || sessionStorage.getItem("userId") || "1";

  // Parse player list from leaderboard API or liveTournament fallback
  const rawPlayersList: any[] =
    leaderboard?.playersInfo ||
    leaderboard?.leaderboard ||
    (Array.isArray(leaderboard) ? leaderboard : null) ||
    liveTournament?.playersInfo ||
    [];

  const hasRealData = rawPlayersList.length > 0;

  const players: Player[] = hasRealData
    ? rawPlayersList.map((p: any, idx: number) => {
      const rank = Number(p.rank || p.player_reward_rank || idx + 1);
      const rawScore = p.player_score ?? p.score ?? 0;
      const score = Number(String(rawScore).replace(/,/g, "")) || 0;
      const msisdn = maskPhone(p.user_phone || p.msisdn || p.phone, p.user_name);
      const avatarUrl = getAvatarUrl(p.user_image || p.avatarUrl, idx);
      const isCurrentUser =
        String(p.user_id) === String(currentUserId) ||
        String(p.player_user_id) === String(currentUserId) ||
        (leaderboard?.myRank && rank === Number(leaderboard.myRank)) ||
        (liveTournament?.myRank && rank === Number(liveTournament.myRank));

      return {
        rank,
        msisdn,
        score,
        avatarUrl,
        isCurrentUser,
      };
    })
    : DEFAULT_PLAYERS;

  const sortedPlayers = [...players].sort((a, b) => a.rank - b.rank);
  const topPlayers = sortedPlayers.filter((p) => p.rank <= 100).slice(0, 100);

  // Current user rank & score
  const currentUserObj = sortedPlayers.find((p) => p.isCurrentUser);
  const myRank = Number(
    leaderboard?.myRank ||
    liveTournament?.myRank ||
    currentUserObj?.rank ||
    1
  );
  const myScore = Number(
    leaderboard?.myScore ?? liveTournament?.myScore ?? currentUserObj?.score ?? 0
  );

  // Top 3 Podium spots:
  // When real data exists, ONLY assign if present (do not inject fake players for missing podium spots)
  const rank1: Player =
    topPlayers.find((p) => p.rank === 1) ||
    topPlayers[0] || {
      rank: 1,
      msisdn: maskPhone(profileUser?.user_phone || "You"),
      score: myScore,
      avatarUrl: `/assets/users/${avatar}`,
      isCurrentUser: true,
    };

  const rank2: Player | null =
    hasRealData
      ? topPlayers.find((p) => p.rank === 2) || (topPlayers.length > 1 ? topPlayers[1] : null)
      : topPlayers[1] || null;

  const rank3: Player | null =
    hasRealData
      ? topPlayers.find((p) => p.rank === 3) || (topPlayers.length > 2 ? topPlayers[2] : null)
      : topPlayers[2] || null;

  const restPlayers = topPlayers.filter((p) => p.rank > 3);

  const gameTitle =
    stateData?.gameTitle ||
    liveTournament?.tournamentInfo?.game_name ||
    liveTournament?.tournamentInfo?.tournament_name ||
    "Leaderboard";

  return (
    <>

      {/* Root viewport container supporting dark and light theme styles dynamically */}
      <div
        className="theme-page flex flex-col max-w-[480px] mx-auto min-h-screen w-full border-x shadow-2xl relative overflow-hidden selection:bg-brand-yellow-100/25"
        style={{ borderColor: "var(--page-shell-border)" }}
      >

        {/* ── Premium Glassmorphic Header Card ── */}
        <div className="pb-4 z-30">
          <div className="theme-header relative overflow-hidden p-3 flex items-center justify-between gap-3 transition-all duration-300">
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
              <div className="flex-1 flex items-center justify-center gap-2">
                <img
                  src="/assets/images/trophy.png"
                  alt="Trophy"
                  className="w-10 h-8 object-contain"
                />
                <div className="flex flex-col text-start leading-none">
                  <div className="flex items-center gap-2">
                    <h1 className="theme-header-title text-base font-semibold leading-tight">
                      {gameTitle}
                    </h1>
                    {leaderboardStatus === "loading" && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-yellow-100" />
                    )}
                  </div>
                  <p className="theme-header-subtitle text-sm sm:text-xs font-semibold mt-0.5 leading-none">
                    Top Player Rankings
                  </p>
                </div>
              </div>
              <div className="w-16 h-16 -my-2 flex-shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition-all hover:scale-105"
                onClick={() => navigate("/settingsStatic")}
              >
                <img
                  src={`/assets/users/${avatar}`}
                  alt="User Avatar"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/assets/users/9.png";
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* User Stats Block (Rank and Best Score) */}
        <style>{`
          @keyframes border-glow-pulse {
            0%, 100% {
              box-shadow: 0 0 10px rgba(255, 202, 32, 0.35);
              border-color: rgba(255, 202, 32, 0.25);
            }
            50% {
              box-shadow: 0 0 24px rgba(255, 202, 32, 0.85);
              border-color: rgba(255, 202, 32, 0.85);
            }
          }
          .animate-glow-pulse {
            animation: border-glow-pulse 2.2s infinite ease-in-out;
          }
        `}</style>
        <div className="mx-4 mt-3 rounded-lg py-3.5 px-6 flex justify-between items-center text-xs select-none relative z-10 border bg-brand-gradient text-brand-black-100 font-black animate-glow-pulse transition-all">
          <div className="flex items-center gap-2">
            <span className="text-slate-950/70 font-semibold text-sm">Your Rank : </span>
            <span className="font-bold text-sm text-slate-950">#{myRank}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-950/70 font-semibold text-sm">Best Score : </span>
            <span className="font-black text-sm text-slate-950">
              {formatScore(myScore)}
            </span>
          </div>
        </div>

        {/* ───────────────── TOP 3 3D PODIUM SECTION ───────────────── */}
        <div className="flex items-end justify-center w-full px-5 mt-5 gap-1.5 select-none">

          {/* ──────────────── Rank 2 (Left) ──────────────── */}
          <div className="flex flex-col items-center w-[29%]">
            {/* 3D Box Stand */}
            <div
              className={`w-full aspect-[3/4.8] flex flex-col items-center justify-between pt-3 pb-0 rounded-2xl overflow-hidden relative border transition-all duration-300 ${rank2
                ? isDarkTheme
                  ? "bg-gradient-to-b from-[#175A9C] via-[#0E3566]/80 to-[#081938]/95 border-white/[0.08] shadow-[0_8px_20px_rgba(0,0,0,0.4)]"
                  : "bg-gradient-to-b from-[#3b82f6]/95 via-[#2563eb]/95 to-[#1d4ed8] border-blue-200/50 shadow-sm"
                : isDarkTheme
                  ? "bg-gradient-to-b from-[#175A9C]/40 via-[#0E3566]/30 to-[#081938]/40 border-dashed border-white/20 shadow-none opacity-85"
                  : "bg-gradient-to-b from-[#3b82f6]/20 via-[#2563eb]/20 to-[#1d4ed8]/20 border-dashed border-blue-300/60 shadow-none opacity-85"
                }`}
            >
              {/* Silver Wreath */}
              <LaurelBadge rankText="2nd" color="#BAC3D6" size={90} isDark={true} />

              {/* Avatar overlapping bottom */}
              <div className="w-full relative mt-auto flex justify-center pb-2">
                {rank2 ? (
                  <div className="w-16 h-16 sm:w-16 sm:h-16 overflow-hidden flex items-center justify-center">
                    <img
                      src={rank2.avatarUrl}
                      alt={rank2.msisdn}
                      className="object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/assets/users/2.png";
                      }}
                    />
                  </div>
                ) : (
                  <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed flex flex-col items-center justify-center ${isDarkTheme ? "border-white/30 bg-white/5 text-white/50" : "border-blue-300 bg-white/40 text-blue-500"}`}>
                    <UserPlus className="w-5 h-5 opacity-70" />
                    <span className="text-[8px] font-black uppercase tracking-wider mt-0.5 opacity-70">Open</span>
                  </div>
                )}
              </div>
            </div>
            {/* Player details */}
            <div className="flex items-center justify-center gap-1 mt-2.5 w-full px-1">
              <span className={`text-[12px] font-bold truncate text-center ${rank2
                ? isDarkTheme ? "text-white" : "text-slate-800"
                : isDarkTheme ? "text-white/40 italic" : "text-slate-400 italic"
                }`}>
                {rank2 ? rank2.msisdn : "Awaiting Player"}
              </span>
              {rank2?.isCurrentUser && (
                <span className="text-[9px] font-black px-1.5 py-0.2 rounded-full bg-[#FFCA20] text-black shrink-0">
                  You
                </span>
              )}
            </div>
            <div className="flex items-center justify-center gap-1 mt-0.5">
              {rank2 ? (
                <span className={`text-[12.5px] font-black ${isDarkTheme ? "text-[#FFCA20]" : "text-[#dfa208]"}`}>
                  {formatScore(rank2.score)}
                </span>
              ) : (
                <span className={`text-[11px] font-semibold tracking-wide ${isDarkTheme ? "text-white/30" : "text-slate-400"}`}>
                  Unclaimed
                </span>
              )}
            </div>
          </div>

          {/* ──────────────── Rank 1 (Center - Elevated) ──────────────── */}
          <div className="flex flex-col items-center w-[33%] z-10">
            {/* 3D Box Stand */}
            <div
              className="w-full aspect-[3/5.2] flex flex-col items-center justify-between pt-4.5 pb-0 rounded-2xl overflow-hidden relative border-2 transition-all duration-300 shadow-sm dark:shadow-[0_12px_28px_rgba(0,0,0,0.6)]"
              style={{ background: "var(--podium-1-bg)", borderColor: "var(--podium-1-border)" }}
            >
              {/* Gold Wreath */}
              <LaurelBadge rankText="1st" color="#FFCA20" size={100} isDark={true} />

              {/* Avatar overlapping bottom */}
              <div className="w-full relative mt-auto flex justify-center pb-2.5">
                <div className={`w-18 h-18 sm:w-20 sm:h-20 overflow-hidden flex items-center justify-center `}>
                  <img
                    src={rank1.avatarUrl}
                    alt={rank1.msisdn}
                    className="object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/assets/users/1.png";
                    }}
                  />
                </div>
              </div>
            </div>
            {/* Player details */}
            <div className="flex items-center justify-center gap-1 mt-2.5 w-full px-1">
              <span className={`text-[12.5px] font-black truncate text-center ${isDarkTheme ? "text-white" : "text-slate-800"}`}>
                {rank1.msisdn}
              </span>
              {rank1.isCurrentUser && (
                <span className="text-[9px] font-black px-1.5 py-0.2 rounded-full bg-[#FFCA20] text-black shrink-0">
                  You
                </span>
              )}
            </div>
            <div className="flex items-center justify-center gap-1 mt-0.5">
              <span className={`text-[13px] font-black ${isDarkTheme ? "text-[#FFCA20]" : "text-[#dfa208]"}`}>
                {formatScore(rank1.score)}
              </span>
            </div>
          </div>

          {/* ──────────────── Rank 3 (Right) ──────────────── */}
          <div className="flex flex-col items-center w-[29%]">
            {/* 3D Box Stand */}
            <div
              className={`w-full aspect-[3/4.4] flex flex-col items-center justify-between pt-2.5 pb-0 rounded-2xl overflow-hidden relative border transition-all duration-300 ${rank3
                ? isDarkTheme
                  ? "bg-gradient-to-b from-[#8E24AA] via-[#4A148C]/80 to-[#1F0038]/95 border border-white/[0.08] shadow-[0_6px_16px_rgba(0,0,0,0.4)]"
                  : "bg-gradient-to-b from-[#c084fc]/95 via-[#a855f7]/95 to-[#7e22ce] border-purple-200/50 shadow-sm"
                : isDarkTheme
                  ? "bg-gradient-to-b from-[#8E24AA]/40 via-[#4A148C]/30 to-[#1F0038]/40 border-dashed border-white/20 shadow-none opacity-85"
                  : "bg-gradient-to-b from-[#c084fc]/20 via-[#a855f7]/20 to-[#7e22ce]/20 border-dashed border-purple-300/60 shadow-none opacity-85"
                }`}
            >
              {/* Bronze Wreath */}
              <LaurelBadge rankText="3rd" color="#C5A059" size={80} isDark={true} />

              {/* Avatar overlapping bottom */}
              <div className="w-full relative mt-auto flex justify-center pb-2">
                {rank3 ? (
                  <div className="w-14 h-14 sm:w-16 sm:h-16 overflow-hidden flex items-center justify-center">
                    <img
                      src={rank3.avatarUrl}
                      alt={rank3.msisdn}
                      className="object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/assets/users/3.png";
                      }}
                    />
                  </div>
                ) : (
                  <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed flex flex-col items-center justify-center ${isDarkTheme ? "border-white/30 bg-white/5 text-white/50" : "border-purple-300 bg-white/40 text-purple-500"}`}>
                    <UserPlus className="w-5 h-5 opacity-70" />
                    <span className="text-[8px] font-black uppercase tracking-wider mt-0.5 opacity-70">Open</span>
                  </div>
                )}
              </div>
            </div>
            {/* Player details */}
            <div className="flex items-center justify-center gap-1 mt-2.5 w-full px-1">
              <span className={`text-[12px] font-bold truncate text-center ${rank3
                ? isDarkTheme ? "text-white" : "text-slate-800"
                : isDarkTheme ? "text-white/40 italic" : "text-slate-400 italic"
                }`}>
                {rank3 ? rank3.msisdn : "Awaiting Player"}
              </span>
              {rank3?.isCurrentUser && (
                <span className="text-[9px] font-black px-1.5 py-0.2 rounded-full bg-[#FFCA20] text-black shrink-0">
                  You
                </span>
              )}
            </div>
            <div className="flex items-center justify-center gap-1 mt-0.5">
              {rank3 ? (
                <span className={`text-[12.5px] font-black ${isDarkTheme ? "text-[#FFCA20]" : "text-[#dfa208]"}`}>
                  {formatScore(rank3.score)}
                </span>
              ) : (
                <span className={`text-[11px] font-semibold tracking-wide ${isDarkTheme ? "text-white/30" : "text-slate-400"}`}>
                  Unclaimed
                </span>
              )}
            </div>
          </div>

        </div>

        {/* ───────────────── LIST OF PLAYERS ───────────────── */}
        <div
          className="theme-leaderboard-list mx-4 rounded-[32px] flex-1 flex flex-col mt-6 px-5 pt-3 pb-4 overflow-y-auto relative scrollbar-none transition-colors duration-300 shadow-lg dark:backdrop-blur-xl dark:shadow-[inset_0_4px_24px_rgba(0,0,0,0.2),0_-4px_1px_rgba(255,255,255,0.7)]"
        >
          {/* Glowing brand yellow accent indicator capsule centered at top edge */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <div className="w-12 h-[3.5px] bg-brand-yellow-100 rounded-full shadow-[0_0_12px_#FFCA20]" />
          </div>

          <div className={restPlayers.length === 0 ? "flex-1 flex flex-col items-center justify-center" : ""}>
            {restPlayers.map((player, idx) => {
              const isCurrentUser = player.isCurrentUser;
              return (
                <div
                  key={`${player.rank}-${idx}`}
                  className={`flex items-center justify-between select-none transition-all ${isCurrentUser
                    ? "border-2 -mx-3 px-3 rounded-xl shadow-sm my-1"
                    : idx === restPlayers.length - 1 ? "" : "border-b"
                    }`}
                  style={
                    isCurrentUser
                      ? { backgroundColor: "var(--leaderboard-me-bg)", borderColor: "var(--leaderboard-me-border)" }
                      : idx === restPlayers.length - 1
                        ? undefined
                        : { borderColor: "var(--leaderboard-row-divider)" }
                  }
                >
                  {/* Left Side: Avatar, MSISDN, Score */}
                  <div className="flex items-center gap-3">
                    {/* Brand-aligned Avatar Wrapper with gradient bg and border */}
                    <div className={`w-12 h-12 overflow-hidden flex items-center justify-center shrink-0 `}>
                      <img
                        src={player.avatarUrl}
                        alt={player.msisdn}
                        className="object-contain mt-1"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `/assets/users/${(idx % 12) + 1}.png`;
                        }}
                      />
                    </div>

                    <div className="flex flex-col text-start">
                      <span className="text-[14px] font-bold leading-tight text-foreground">
                        {player.msisdn}
                        {isCurrentUser && <span className="font-semibold text-[11px] ml-1.5 theme-muted-text">(You)</span>}
                      </span>
                      {/* Brand yellow score */}
                      <div className="flex items-center gap-1 mt-1 leading-none">
                        <span className="text-[13px] font-black leading-none theme-accent-text">
                          {formatScore(player.score)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Gold Wreath Badge */}
                  <div className="shrink-0 mr-1">
                    <LaurelBadge rankText={`${player.rank}`} color="#C5A059" size={70} isDark={isDarkTheme} />
                  </div>
                </div>
              );
            })}

            {topPlayers.length < 100 && (
              <div
                className={`w-full ${restPlayers.length > 0 ? "mt-2 pt-3 border-t" : "py-5"} pb-1 flex flex-col items-center text-center border-border`}
              >
                <span className="text-base font-bold theme-accent-text">
                  No More Ranked Players
                </span>
                <p className="text-sm mt-1 max-w-[280px] theme-muted-text">
                  Leaderboard rankings update as players join the tournament and score. Score as high as you can to reach the top!
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
      <BottomNavBarNew />
    </>
  );
};

export default LeaderboardJazzStatic;
