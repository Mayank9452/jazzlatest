import React from "react";
import { Award, Coins, Gift, Wifi } from "lucide-react";

export type RewardKind = "coins" | "data" | "topup" | "voucher" | "mixed";

export interface RewardDisplayInfo {
  kind: RewardKind;
  label: string;
}

export const TopupIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => {
  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 80 80"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Mobile Outline */}
        <rect
          x="12"
          y="3"
          width="48"
          height="74"
          rx="6"
          stroke="currentColor"
          strokeWidth="6"
        />

        {/* Top Speaker / Camera */}
        <rect
          x="31"
          y="7"
          width="10"
          height="2.5"
          rx="1.25"
          fill="currentColor"
        />

        {/* Top Bezel Divider */}
        <path d="M12 12H60" stroke="currentColor" strokeWidth="6" />

        {/* Bottom Bezel Divider */}
        <path d="M12 68H60" stroke="currentColor" strokeWidth="6" />

        {/* Speed / Power Lines */}
        <rect x="30" y="31" width="10" height="2.5" rx="1.25" fill="currentColor" />
        <rect x="26" y="39" width="14" height="2.5" rx="1.25" fill="currentColor" />
        <rect x="30" y="47" width="10" height="2.5" rx="1.25" fill="currentColor" />

        {/* Floating Circle */}
        <circle
          cx="61"
          cy="40"
          r="14"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="4"
        />

        {/* Lightning Bolt */}
        <path
          d="M63 31 L56 40.5 H61 L58.5 50 L66 39 H62 L64.5 31 Z"
          fill="white"
        />
      </svg>
    </div>
  );
};

/**
 * Resolves tournament reward kind and label from `fee_reward_type`:
 * - 1: Coins
 * - 2: Data Pack (GB)
 * - 3: TalkTime / Topup
 * - 4: Coupons / Voucher
 * - 5: Mixed Prize
 */
export function getRewardDisplayInfo(game: any, defaultPrize = "0"): RewardDisplayInfo {
  const feeRewardType = game?.fee_reward_type != null ? String(game.fee_reward_type).trim() : "";

  let kind: RewardKind = "coins";
  if (feeRewardType === "1") {
    kind = "coins";
  } else if (feeRewardType === "2") {
    kind = "data";
  } else if (feeRewardType === "3") {
    kind = "topup";
  } else if (feeRewardType === "4") {
    kind = "voucher";
  } else if (feeRewardType === "5") {
    kind = "mixed";
  } else {
    // Fallback for static showcase items that define numeric rewardType / reward_type
    const staticType = game?.rewardType ?? game?.reward_type;
    if (staticType === 1) kind = "voucher";
    else if (staticType === 2) kind = "topup";
    else kind = "coins";
  }

  const rawPrize = String(game?.fee_prize_1 ?? game?.prize ?? defaultPrize).trim();
  const numericVal = Number(rawPrize.replace(/,/g, ""));
  const formattedNumeric =
    rawPrize && !Number.isNaN(numericVal) ? numericVal.toLocaleString() : rawPrize || defaultPrize;

  switch (kind) {
    case "data": {
      const label = /gb/i.test(rawPrize) ? rawPrize : `${rawPrize || defaultPrize} GB Data`;
      return { kind, label };
    }
    case "topup":
      return { kind, label: `Rs ${formattedNumeric} Topup` };
    case "voucher":
      return { kind, label: `Rs ${formattedNumeric} Voucher` };
    case "mixed": {
      const desc = String(game?.tournament_description || "").trim();
      return { kind, label: desc || "Mixed Prize" };
    }
    case "coins":
    default:
      return { kind: "coins", label: `${formattedNumeric} Coins` };
  }
}

const PRIZE_RANK_TIERS: ReadonlyArray<{ key: string; count: number }> = [
  { key: "fee_prize_1", count: 1 },    // Rank 1
  { key: "fee_prize_2", count: 1 },    // Rank 2
  { key: "fee_prize_3", count: 1 },    // Rank 3
  { key: "fee_prize_4", count: 2 },    // Rank 4-5
  { key: "fee_prize_5", count: 5 },    // Rank 6-10
  { key: "fee_prize_6", count: 15 },   // Rank 11-25
  { key: "fee_prize_7", count: 25 },   // Rank 26-50
  { key: "fee_prize_8", count: 50 },   // Rank 51-100
  { key: "fee_prize_9", count: 100 },  // Rank 101-200
  { key: "fee_prize_10", count: 100 }, // Rank 201-300
  { key: "fee_prize_11", count: 100 }, // Rank 301-400
  { key: "fee_prize_12", count: 100 }, // Rank 401-500
];

const parseNumericPrize = (value: unknown): number => {
  if (value === null || value === undefined) return 0;
  const cleaned = String(value)
    .replace(/,/g, "")
    .replace(/gb|rs\.?/gi, "")
    .trim();
  if (!cleaned) return 0;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

/**
 * Computes the tournament Prize Pool display info:
 * - For `fee_reward_type === "5"` (mixed prizes), displays `tournament_description`.
 * - For other reward types (1: Coins, 2: GB, 3: Topup, 4: Coupons), sums all non-null
 *   `rewardRanksList` entries or `fee_prize_1`..`fee_prize_12` multiplied by rank holders.
 */
export function getTournamentPrizePoolInfo(
  game: any,
  rewardRanksList?: any[]
): RewardDisplayInfo {
  const feeRewardType =
    game?.fee_reward_type != null ? String(game.fee_reward_type).trim() : "";

  if (feeRewardType === "5") {
    const desc = String(game?.tournament_description || "").trim();
    return {
      kind: "mixed",
      label: desc || "Mixed Prize",
    };
  }

  let totalPrizePool = 0;

  if (Array.isArray(rewardRanksList) && rewardRanksList.length > 0) {
    totalPrizePool = rewardRanksList.reduce((total: number, item: any) => {
      const prize = parseNumericPrize(item?.prize);
      if (prize <= 0) return total;
      const rankStr = String(item?.rank || "");
      const rangeMatch = rankStr.match(/(\d+)\s*-\s*(\d+)/);
      let count = 1;
      if (rangeMatch) {
        const start = parseInt(rangeMatch[1], 10);
        const end = parseInt(rangeMatch[2], 10);
        if (!Number.isNaN(start) && !Number.isNaN(end) && end >= start) {
          count = end - start + 1;
        }
      }
      return total + count * prize;
    }, 0);
  }

  if (totalPrizePool <= 0 && game) {
    totalPrizePool = PRIZE_RANK_TIERS.reduce((sum, { key, count }) => {
      const val = game?.[key];
      if (val === null || val === undefined || String(val).trim() === "") {
        return sum;
      }
      return sum + count * parseNumericPrize(val);
    }, 0);
  }

  return getRewardDisplayInfo({
    fee_reward_type: game?.fee_reward_type,
    rewardType: game?.rewardType,
    reward_type: game?.reward_type,
    fee_prize_1: totalPrizePool,
  });
}

export const RewardIcon: React.FC<{
  kind: RewardKind;
  className?: string;
}> = ({ kind, className = "w-5 h-5 shrink-0" }) => {
  switch (kind) {
    case "data":
      return <Wifi className={className} />;
    case "topup":
      return <TopupIcon className={className} />;
    case "voucher":
      return <Gift className={className} />;
    case "mixed":
      return <Award className={className} />;
    case "coins":
    default:
      return <Coins className={className} />;
  }
};

/**
 * Formats a spin wheel win prize label without duplicating prefixes or dropping units.
 */
export function getSpinWonPrizeText(result: any): string {
  const rawPrize = String(result?.prize || result?.value || "").trim();
  const rawName = String(result?.name || result?.resultText || "").trim();
  if (rawPrize) {
    if (/^\d[\d,]*$/.test(rawPrize)) {
      return rawName || `${rawPrize} Coins`;
    }
    return rawPrize;
  }
  return rawName;
}

export const SpinWonPrizeLine: React.FC<{ result: any }> = ({ result }) => {
  const wonRewardLabel = getSpinWonPrizeText(result);
  if (!wonRewardLabel) return null;
  const hasWonPrefix = /^(you\s+won|won|congratulations)/i.test(wonRewardLabel);
  return (
    <p className="text-base font-bold text-white mb-2">
      {hasWonPrefix ? (
        wonRewardLabel
      ) : (
        <>
          You Won <span className="theme-accent-text">{wonRewardLabel}</span>!
        </>
      )}
    </p>
  );
};
