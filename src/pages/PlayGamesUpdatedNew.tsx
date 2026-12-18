"use client";

import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { BottomNavBar } from "@/components/BottomNavBar";
import {
  Timer,
  ArrowLeft,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { logout } from "@/features/auth/authSlice";
import { fetchPlayGamesData } from "@/features/playGames/playGamesSlice";
import { postJazzLiveTournamentScore } from "@/features/jazzTournament/jazzTournamentAPI";
import { exitJazzTargetModeThunk } from "@/features/jazzTarget/jazzTargetSlice";
import { toast } from "@/hooks/use-toast";
import socket from "@/utils/socket";
import { fetchDashboardData } from "@/features/dashboard/dashboardSlice";
import {
  fetchStartOtherGames,
  fetchStopOtherGames,
} from "@/features/otherGames/otherGamesSlice";
import { Button } from "@/components/ui/button";
import PopupBannerTimeLimit from "@/components/PopupBannerTimeLimit";

const PlayGamesUpdatedNew = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useAppSelector((state) => state?.config);
  const dispatch = useAppDispatch();
  const { game, category, game_id } = useParams();
  const stateData = location.state as any;
  const isTargetMode = Boolean(stateData?.isTarget || stateData?.type === "target");
  const isTournament = !isTargetMode && Boolean(stateData?.isTournament || stateData?.tournament_id);
  const tournamentId = stateData?.tournament_id;
  const targetGameId = stateData?.game_id || game_id || game;
  const gameboostId = stateData?.gameboost_id || targetGameId;
  const playerProfileId = stateData?.player_profile_id;
  const tournamentGameLink = stateData?.gameLink;
  const tournamentGameTitle = stateData?.gameTitle || "Tournament Game";
  const saveScoreTime = useAppSelector((state) => state.jazzGame.saveScoreTime);
  const hasSavedScoreRef = useRef(false);

  const saveTournamentScore = async () => {
    if (hasSavedScoreRef.current) return;
    if (isTargetMode && gameboostId) {
      hasSavedScoreRef.current = true;
      try {
        const res: any = await dispatch(
          exitJazzTargetModeThunk({
            gameboostId,
            saveScoreTime: stateData?.saveScoreTime || saveScoreTime || "",
            type: stateData?.type || "target",
          })
        ).unwrap();
        if (res?.message) {
          toast({
            title: res.message,
          });
        }
      } catch (err) {
        console.error("Error exiting target mode:", err);
      }
      return;
    }

    if (isTournament && tournamentId && targetGameId && playerProfileId) {
      hasSavedScoreRef.current = true;
      try {
        console.log("Submitting tournament score:", { tournamentId, targetGameId, playerProfileId });
        await postJazzLiveTournamentScore(tournamentId, targetGameId, playerProfileId);
      } catch (err) {
        console.error("Error submitting tournament score:", err);
      }
    }
  };
  // console.log(game);
  // console.log(category);
  const rawGames = useAppSelector((state) => state?.playGames);
  const rawDashboard = useAppSelector((state) => state?.dashboard);
  const games = rawGames?.data?.data ?? [];
  const [isOpen, setIsOpen] = useState(true);
  const dashboard = rawDashboard?.data?.data;
  const otherGamesRef = useRef<any>(null);
  const [defaultValue, setDefaultValue] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [popupShown, setPopupShown] = useState(false);
  const auth = useAppSelector((state) => state?.auth);
  const [showTimeLimitPopup, setShowTimeLimitPopup] = useState(false);
  const [timeLimitMessage, setTimeLimitMessage] = useState("");

  useEffect(() => {
    if (game) {
      fetchData();
    } else {
      navigate(`/`);
    }
    return () => {
      // console.log("::Page leaves::");
      stopPlaying(); // 👈 when navigating away
    };
  }, [game]);

  useEffect(() => {
    if (defaultValue) {
      startCountdown();
    }
  }, [defaultValue]);

  const fetchData = async () => {
    await dispatch(fetchPlayGamesData(game) as any).then((res: any) => {
      if (res?.payload?.code === 401) {
        dispatch(logout());
      }
      if (res?.payload?.code === 500) {
        navigate(`/`);
      }
    });
    await fetchDashboardAPI();
    await dispatch(fetchStartOtherGames({})).then((res: any) => {
      if (res?.payload?.session) {
        otherGamesRef.current = res?.payload?.session;
      }
      setIsPlaying(true);
    });
  };

  const fetchDashboardAPI = async () => {
    await dispatch(fetchDashboardData() as any).then((res: any) => {
      if (res?.payload?.code === 401) {
        dispatch(logout());
      }
      // ⭐ NEW: unlimited user logic
      if (res?.payload?.data?.otherGames?.unlimited) {
        setDefaultValue(null); // remove timer
        stopCountdown(); // ensure no leftover interval
        return; // skip the timer checks
      }
      if (res?.payload?.data?.otherGames?.remaining == 0) {
        callBackGame({ message: "Time limit reached. Come back after 24h." });
      }
      if (res?.payload?.data?.otherGames) {
        setDefaultValue(res?.payload?.data?.otherGames?.remaining);
      }
    });
  };

  // const callBackGame = ({ message = "" }) => {
  //   if (popupShown) return;
  //   Swal.fire({
  //     icon: "error",
  //     title: language == "my" ? "ကန့်သတ်ချိန်ရောက်ပြီ။" : "Time limit reached",
  //     text: language == "my" ? "ကန့်သတ်ချိန်ရောက်ပြီ။ ၂၄ နာရီနောက်မှ ပြန်လာပါ။" : message ?? "Time limit reached. Come back after 24h.",
  //     confirmButtonText: "OK",
  //     width: "280px",
  //     customClass: {
  //       popup: "small-popup",
  //       title: "small-title",
  //     },
  //     allowOutsideClick: true,   // clicking outside closes popup
  //     allowEscapeKey: true,      // ESC closes popup
  //     allowEnterKey: true,       // Enter also confirms
  //   }).then(() => {
  //     // Always navigate no matter how popup closes
  //     navigate('/dashboard');
  //   });
  // }

  const callBackGame = ({ message = "" }) => {
    if (popupShown) return;
    console.log(showTimeLimitPopup);
    console.log(popupShown);
    setPopupShown(true);
    setTimeLimitMessage(message);
    setShowTimeLimitPopup(true);

    stopPlaying(); // stop game session immediately
  };

  useEffect(() => {
    const handler = async (data: any) => {
      // console.log("🔥 RECEIVED SOCKET EVENT:", data);
      await fetchDashboardAPI();
    };

    socket.on("otherGames:timerOver", handler);

    return () => {
      socket.off("otherGames:timerOver", handler); // cleanup
    };
  }, []);

  const stopPlaying = async () => {
    if (isTournament || isTargetMode) {
      await saveTournamentScore();
    }
    if (otherGamesRef.current?.id && dashboard?.otherGames?.remaining !== 0) {
      await dispatch(
        fetchStopOtherGames({ sessionId: otherGamesRef.current.id }) as any,
      ).then((res: any) => {
        if (res?.payload?.code === 401) {
          dispatch(logout());
        }
      });
      // await fetchDashboardAPI();
      stopCountdown();
      setIsPlaying(false);
    }
  };

  // 👇 stop game if tab is closed/refreshed
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      stopPlaying();
      if (isTournament || isTargetMode) {
        saveTournamentScore();
      }
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isTournament, isTargetMode, tournamentId, targetGameId, gameboostId, playerProfileId]);

  // 👉 start countdown
  const startCountdown = () => {
    console.log(defaultValue);
    if (defaultValue === null) return; // ⭐ unlimited → no countdown
    if (intervalRef.current) return; // already running

    intervalRef.current = setInterval(() => {
      setDefaultValue((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // 👉 stop countdown
  const stopCountdown = () => {
    if (defaultValue === null) return; // ⭐ unlimited → no countdown
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  return (
    <div>
      {/* <TopBar /> */}

      <main className="min-h-screen relative">
        {rawDashboard?.status == "succeeded" && defaultValue !== null && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <Button
              variant="outline"
              size="sm"
              className={`absolute top-5 end-5 border-primary/20 bg-card/50 dark:bg-card/10 backdrop-blur-sm hover:bg-card/10 hover:dark:bg-card/20 transition-smooth gap-0 ${defaultValue < 11 ? "border-red-500/20 " : ""}`}
            >
              <Timer
                className={`h-4 w-4 mr-2 text-primary duration-1000 ${defaultValue < 11 ? "text-red-500 animate-pulse" : ""}`}
              />
              <span
                className={`font-bold text-primary duration-1000 ${defaultValue < 11 ? "text-red-500 animate-pulse" : ""}`}
              >
                {defaultValue ?? 0}
              </span>
            </Button>
          </motion.div>
        )}

        <div>
          {/* <div className="space-y-6"> */}
          {/* Games Grid */}
          <main className="min-h-[100dvh] relative">
            {(isTournament || isTargetMode) && (
              <div className="absolute top-4 left-4 z-50">
                <button
                  onClick={async () => {
                    await stopPlaying();
                    navigate(-1);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white text-xs font-bold transition-all shadow-md active:scale-95"
                >
                  <ArrowLeft className="w-4 h-4 text-[#FFCA20]" />
                  {/* <span>Exit Game</span> */}
                </button>
              </div>
            )}
            <div className="flex items-center justify-center">
              {(((isTournament || isTargetMode) && tournamentGameLink) ||
                (games?.game_play_link && dashboard?.otherGames?.remaining !== 0)) && (
                  <div
                    className={`w-full transition-all duration-300 ${isOpen ? "h-[100dvh]" : "h-[calc(100dvh-80px)]"
                      }`}
                  >
                    <iframe
                      src={tournamentGameLink || games?.game_play_link || ""}
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                )}
            </div>
          </main>
        </div>
      </main>

      {showTimeLimitPopup && (
        <PopupBannerTimeLimit
          isShow={showTimeLimitPopup}
          onClose={() => {
            setShowTimeLimitPopup(false);
            if (location.state?.fromPremium) {
              sessionStorage.setItem("premium_access_token", "1");
              navigate("/premium-games", {
                state: { allowed: true, handle: location.state?.handle },
              });
            } else {
              navigate("/dashboard");
            }
          }}
          data={{
            title:
              language === "my"
                ? "ကန့်သတ်ချိန်ရောက်ပြီ။"
                : "Time limit reached",
            description:
              language === "my"
                ? "ကန့်သတ်ချိန်ရောက်ပြီ။ ၂၄ နာရီနောက်မှ ပြန်လာပါ။"
                : "Time limit reached. Come back after 24h.",
            image: true,
            autoCloseTimer: 0, // no auto-close, user must acknowledge
          }}
        />
      )}

      <BottomNavBar isToggle={true} isOpen={isOpen} setIsOpen={setIsOpen} />
    </div>
  );
};

export default PlayGamesUpdatedNew;
