import React from "react";
import { updateLiveTournamentScore } from "@/apiServices/igplApi";
import { postJazzLiveTournamentScore } from "@/features/jazzTournament/jazzTournamentAPI";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { exitJazzTargetModeThunk } from "@/features/jazzTarget/jazzTargetSlice";
import GameIframeShell from "./GameIframeShell";

interface GameViewerNewProps {
  fromGame?: boolean;
  isTarget?: boolean;
  url: string;
  name?: string;
  orientation: "Portrait" | "Landscape";
  onClose: (exitResult?: any) => void;
  game?: any;
}

const GameViewerNew: React.FC<GameViewerNewProps> = ({
  fromGame,
  isTarget,
  url,
  name,
  onClose,
  game,
}) => {
  const dispatch = useAppDispatch();
  const saveScoreTime = useAppSelector((state) => state.jazzGame.saveScoreTime);
  const liveTournament = useAppSelector(
    (state) => state.jazzTournament.liveTournament
  );

  const isTargetGame = Boolean(isTarget || game?.type === "target");
  const isTournamentGame = !fromGame && !isTargetGame;
  const tournamentEnd =
    game?.tournament_end ||
    game?.tournamentInfo?.tournament_end ||
    (liveTournament as any)?.tournamentInfo?.tournament_end ||
    "";

  const updateTournamentScore = async () => {
    try {
      const tournamentId = game?.tournament_id;
      const gameId =
        game?.gameInfo?.game_gameboost_id ||
        game?.tournament_game_id ||
        game?.game_id;
      const playerProfileId = game?.player_profile_id;

      if (tournamentId && gameId && playerProfileId) {
        await postJazzLiveTournamentScore(tournamentId, gameId, playerProfileId);
      } else {
        await updateLiveTournamentScore(
          tournamentId,
          game?.gameInfo?.game_gameboost_id,
          playerProfileId
        );
      }
    } catch (error) {
      console.error("Error updating Live Tournament Score:", error);
    } finally {
      onClose();
    }
  };

  const exitTargetGame = async () => {
    let exitRes: any = null;
    try {
      const gameboostId =
        game?.gameboost_id ||
        game?.gameInfo?.game_gameboost_id ||
        game?.game_gameboost_id ||
        game?.game_id;

      if (gameboostId) {
        const resolvedSaveScoreTime = game?.saveScoreTime || saveScoreTime || "";
        exitRes = await dispatch(
          exitJazzTargetModeThunk({
            gameboostId,
            saveScoreTime: resolvedSaveScoreTime,
            type: game?.type || "target",
          })
        ).unwrap();
      }
    } catch (error) {
      console.error("Error exiting Target Mode:", error);
    } finally {
      onClose(exitRes);
    }
  };

  const handleCloseFrame = () => {
    if (isTargetGame) {
      exitTargetGame();
    } else if (fromGame) {
      onClose();
    } else {
      updateTournamentScore();
    }
  };

  return (
    <GameIframeShell
      url={url}
      title={name || "Game"}
      showCountdown={isTournamentGame}
      countdownEnd={tournamentEnd}
      isOverlay={true}
      onBack={handleCloseFrame}
    />
  );
};

export default GameViewerNew;
