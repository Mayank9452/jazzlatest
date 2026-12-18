import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Clock, Maximize, Minimize } from "lucide-react";

interface GameIframeShellProps {
  url?: string;
  title: string;
  showCountdown?: boolean;
  countdownEnd?: string;
  loading?: boolean;
  isOverlay?: boolean;
  onBack: () => void;
  fallbackAction?: React.ReactNode;
}

const parseEndTimestamp = (endString?: string) => {
  if (!endString) return NaN;
  const direct = new Date(endString).getTime();
  if (!Number.isNaN(direct)) return direct;
  return new Date(String(endString).replace(" ", "T")).getTime();
};

const GameIframeShell: React.FC<GameIframeShellProps> = ({
  url,
  title,
  showCountdown = false,
  countdownEnd,
  loading = false,
  isOverlay = false,
  onBack,
  fallbackAction,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    if (!showCountdown || !countdownEnd) return;
    const endTime = parseEndTimestamp(countdownEnd);
    if (Number.isNaN(endTime)) return;

    const updateCountdown = () => {
      const diff = endTime - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: "00", hours: "00", minutes: "00", seconds: "00" });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
      });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [showCountdown, countdownEnd]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    const element = containerRef.current;
    if (!document.fullscreenElement && element) {
      element.requestFullscreen().catch((err) => console.error(err));
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch((err) => console.error(err));
    }
  };

  return (
    <div
      ref={containerRef}
      className={`${isOverlay ? "fixed inset-0 z-[9999]" : "relative"
        } w-full h-[100dvh] bg-black flex flex-col overflow-hidden select-none`}
    >
      {/* Top Header Bar */}
      <div className="w-full h-11 bg-[#1a1a1a]/95 backdrop-blur-md border-b border-white/10 px-3 flex items-center justify-between text-white shrink-0 z-50">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-xs font-semibold cursor-pointer border border-white/10 text-white"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4 text-[#FFCA20]" />
        </button>

        {showCountdown && countdownEnd ? (
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold min-w-0">
            <Clock className="w-3.5 h-3.5 text-[#FFCA20] shrink-0" />
            {/* <span className="text-white/75 text-[11px] font-semibold whitespace-nowrap">
              Ends In
            </span> */}
            <div className="flex items-center gap-0.5 text-xs font-bold">
              <span className="px-1.5 py-0.5 rounded bg-white/10 border border-white/10 text-white">
                {timeLeft.days}d
              </span>
              <span className="text-white/40">:</span>
              <span className="px-1.5 py-0.5 rounded bg-white/10 border border-white/10 text-white">
                {timeLeft.hours}h
              </span>
              <span className="text-white/40">:</span>
              <span className="px-1.5 py-0.5 rounded bg-white/10 border border-white/10 text-white">
                {timeLeft.minutes}m
              </span>
              <span className="text-white/40">:</span>
              <span className="animate-pulse px-1.5 py-0.5 rounded bg-white/10 border border-[#FFCA20]/60 text-[#FFCA20]">
                {timeLeft.seconds}s
              </span>
            </div>
          </div>
        ) : (
          <span className="text-sm font-bold truncate max-w-[200px] text-center text-white">
            {title}
          </span>
        )}

        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 transition-all cursor-pointer text-white/80 hover:text-white border border-white/10"
          title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
        >
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Game Frame */}
      <div className="flex-1 w-full bg-black flex items-center justify-center relative overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-2 text-white/70">
            <div className="w-8 h-8 border-2 border-[#FFCA20] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-medium">Loading game...</span>
          </div>
        ) : url ? (
          <iframe
            id="game-iframe"
            src={url}
            title={title || "Game Viewer"}
            className="w-full h-full border-0 block"
            allowFullScreen
          />
        ) : (
          <div className="text-center text-white space-y-4">
            <p className="text-sm text-white/70">Game cannot be loaded</p>
            {fallbackAction}
          </div>
        )}
      </div>
    </div>
  );
};

export default GameIframeShell;
