"use client";

import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { fetchPlayGamesData } from "@/features/playGames/playGamesSlice";
import { postJazzLiveTournamentScore } from "@/features/jazzTournament/jazzTournamentAPI";
import { exitJazzTargetModeThunk } from "@/features/jazzTarget/jazzTargetSlice";
import { toast } from "@/hooks/use-toast";
import { logout } from "@/features/auth/authSlice";
import { Button } from "@/components/ui/button";
import GameIframeShell from "./GameIframeShell";

interface TournamentPlayState {
  isTournament?: boolean;
  isTarget?: boolean;
  type?: string;
  tournament_id?: string | number;
  game_id?: string | number;
  gameboost_id?: string | number;
  player_profile_id?: string | number;
  saveScoreTime?: string;
  gameLink?: string;
  gameTitle?: string;
  tournament_end?: string;
  orientation?: string;
}

const PlayGamesUpdatedNew = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { game_id } = useParams();
  const dispatch = useAppDispatch();

  const stateData = location.state as TournamentPlayState | null;
  const isTargetMode = Boolean(stateData?.isTarget || stateData?.type === "target");
  const isTournament = !isTargetMode && Boolean(stateData?.isTournament || stateData?.tournament_id);
  const tournamentId = stateData?.tournament_id;
  const targetGameId = stateData?.game_id || game_id;
  const gameboostId = stateData?.gameboost_id || targetGameId;
  const playerProfileId = stateData?.player_profile_id;

  const rawGames = useAppSelector((state) => state?.playGames);
  const saveScoreTime = useAppSelector((state) => state.jazzGame.saveScoreTime);
  const liveTournament = useAppSelector((state) => state.jazzTournament.liveTournament);
  const tournamentEnd =
    stateData?.tournament_end ||
    (liveTournament as any)?.tournamentInfo?.tournament_end ||
    "";
  const resolvedGameTitle =
    stateData?.gameTitle ||
    rawGames?.data?.data?.gameInfo?.game_name ||
    rawGames?.data?.data?.game_name ||
    "Game";

  const [loading, setLoading] = useState(true);

  // Score/exit save guard (runs only once per session)
  const hasSavedScoreRef = useRef(false);

  // Determine game URL: tournament/target URL from state or regular game URL
  const gameLink = stateData?.gameLink || rawGames?.data?.data?.gameLink;

  // Submit tournament score or exit target mode upon close/exit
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
        console.error("Error submitting live tournament score:", err);
      }
    }
  };

  // ================= FETCH GAME (if not tournament/target with pre-loaded gameLink) =================
  useEffect(() => {
    if ((isTournament || isTargetMode) && stateData?.gameLink) {
      setLoading(false);
      return;
    }

    if (!game_id) {
      navigate("/");
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const res: any = await dispatch(fetchPlayGamesData(game_id) as any);
        if (res?.payload?.code === 401) {
          dispatch(logout());
          return;
        }
      } catch (err) {
        console.error("Game fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [game_id, isTournament, isTargetMode, stateData?.gameLink, dispatch, navigate]);

  // ================= SAVE SCORE ON UNMOUNT OR TAB CLOSE =================
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveTournamentScore();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      saveTournamentScore();
    };
  }, [tournamentId, targetGameId, gameboostId, playerProfileId, isTournament, isTargetMode]);

  // ================= EXIT ACTION =================
  const handleCloseOrBack = async () => {
    await saveTournamentScore();
    navigate(-1);
  };

  const openInNewTab = () => {
    if (gameLink) {
      window.open(gameLink, "_blank");
    }
  };

  return (
    <GameIframeShell
      url={gameLink}
      title={resolvedGameTitle}
      showCountdown={isTournament}
      countdownEnd={tournamentEnd}
      loading={loading}
      onBack={handleCloseOrBack}
      fallbackAction={
        <Button onClick={openInNewTab} className="bg-[#FFCA20] text-black hover:bg-[#FFCA20]/90">
          Open Game
        </Button>
      }
    />
  );
};

export default PlayGamesUpdatedNew;
