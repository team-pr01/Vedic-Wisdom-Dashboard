/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import {
  Award,
  Crown,
  GripVertical,
  Medal,
  Trash2,
  User,
  HandCoins,
} from "lucide-react";
import type { TWinner } from "./WinnersList";
import IconButtonWithToolTip from "../../../Reusable/IconButtonWithToolTip/IconButtonWithToolTip";
import ClaimedRewardDetails from "../ClaimedRewardDetails/ClaimedRewardDetails";

type TWinnerCardProps = {
  winner: TWinner;
  index: number;
  isDragging: boolean;
  isDragOver: boolean;
  isBusy: boolean;
  onDragStart: (index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragEnd: () => void;
  onRemoveClick: (winner: TWinner) => void;
  onApproveReward?: (winner: TWinner) => Promise<void> | void;
  onMarkProcessing?: (winner: TWinner) => Promise<void> | void;
  onPaymentCompleted?: (winner: TWinner) => Promise<void> | void;
};

const getRankBadge = (rank: number) => {
  if (rank === 1)
    return {
      icon: Crown,
      bg: "bg-amber-100",
      text: "text-amber-600",
      border: "border-amber-300",
    };
  if (rank === 2)
    return {
      icon: Medal,
      bg: "bg-neutral-200",
      text: "text-neutral-600",
      border: "border-neutral-300",
    };
  if (rank === 3)
    return {
      icon: Award,
      bg: "bg-orange-100",
      text: "text-orange-700",
      border: "border-orange-300",
    };
  return {
    icon: null,
    bg: "bg-neutral-100",
    text: "text-neutral-500",
    border: "border-neutral-200",
  };
};

const WinnerCard = ({
  winner,
  index,
  isDragging,
  isDragOver,
  isBusy,
  onDragStart,
  onDragOver,
  onDragEnd,
  onRemoveClick,
}: TWinnerCardProps) => {
  const badge = getRankBadge(winner.rank);
  const BadgeIcon = badge.icon;

  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);

  const paymentInfo = {
    currency: winner?.currency,
    prizeAmount: winner?.prizeAmount,
    coinAmountWon: winner?.coinAmountWon,
    rewardClaimMethod: winner?.rewardClaimMethod,
    paymentDetails: winner?.paymentDetails,
    rewardClaimedAt: winner?.rewardClaimedAt,
    paymentStatus: winner?.paymentStatus,
    winnerName: winner?.name,
    winnerEmail: winner?.email,
    winnerPhone: winner?.phoneNumber,
    winnerAvatar: winner?.profilePicture,
  };

  return (
    <>
      <div
        draggable={!isBusy}
        onDragStart={() => onDragStart(index)}
        onDragOver={(e) => onDragOver(e, index)}
        onDragEnd={onDragEnd}
        className={`flex items-center gap-3 px-5 py-4 transition-all ${
          isBusy
            ? "cursor-not-allowed opacity-80"
            : "cursor-grab active:cursor-grabbing"
        } ${isDragging ? "opacity-50 bg-neutral-50" : "bg-white"} ${
          isDragOver && !isDragging ? "border-t-2 border-primary-10" : ""
        }`}
      >
        <GripVertical
          size={16}
          className="text-neutral-300 hover:text-neutral-500 shrink-0"
        />

        {/* Rank Badge */}
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border ${badge.bg} ${badge.text} ${badge.border}`}
        >
          {BadgeIcon ? <BadgeIcon size={18} /> : winner.rank}
        </div>

        {/* Avatar */}
        {winner.profilePicture ? (
          <img
            src={winner.profilePicture}
            alt={winner.name}
            className="w-11 h-11 rounded-full object-cover shrink-0 border border-neutral-200"
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-primary-10/10 text-primary-10 flex items-center justify-center shrink-0">
            <User size={18} />
          </div>
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-neutral-900 truncate">
              {winner.name}
            </p>
            {winner.isManual && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 font-medium shrink-0">
                Manual
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-500 truncate">{winner.email}</p>
        </div>

        {/* Score */}
        {winner.totalScore !== undefined && (
          <div className="text-right shrink-0 mr-2">
            <p className="text-sm font-semibold text-neutral-900">
              {winner.totalScore}
            </p>
            <p className="text-[10px] text-neutral-400 uppercase">Score</p>
          </div>
        )}

        {/* Reward Claimed Indicator */}
        {winner?.isRewardClaimed && (
          <IconButtonWithToolTip
            Icon={HandCoins}
            tooltip="View Reward Claim Details"
            textColor="text-primary-10"
            onClick={() => setIsRewardModalOpen(true)}
          />
        )}

        {/* Remove (manual only) */}
        {winner.isManual ? (
          <button
            type="button"
            onClick={() => onRemoveClick(winner)}
            disabled={isBusy}
            className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Remove manual winner"
          >
            <Trash2 size={15} />
          </button>
        ) : (
          <span
            className="p-2 text-neutral-200 cursor-not-allowed shrink-0"
            title="Auto-generated participants cannot be removed"
          >
            <Trash2 size={15} />
          </span>
        )}
      </div>

      {/* Reward Claim Details Modal */}
      <ClaimedRewardDetails
        progressId={winner?.progressId as string}
        paymentInfo={paymentInfo}
        isOpen={isRewardModalOpen}
        onClose={() => setIsRewardModalOpen(false)}
      />
    </>
  );
};

export default WinnerCard;
