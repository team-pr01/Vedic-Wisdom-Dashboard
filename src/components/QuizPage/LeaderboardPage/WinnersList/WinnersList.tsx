import { Trophy } from "lucide-react";
import WinnerCard from "./WinnerCard";
import Loader from "../../../Reusable/Loader/Loader";
import Button from "../../../Reusable/Button/Button";

export type TWinner = {
  _id: string; // userId
  progressId?: string; // userId
  rank: number;
  name: string;
  profilePicture?: string;
  phoneNumber?: string;
  email?: string;
  totalScore?: number;
  isManual?: boolean;
  isRewardClaimed?: boolean;
  currency?: string;
  prizeAmount?: number;
  coinAmountWon?: number;
  rewardClaimMethod?: "coins" | "payment";
  paymentDetails?: {
    method: string;
    accountName?: string;
    branchName?: string;
    routingNumber?: string;
    accountNumber: string;
  };
  rewardClaimedAt?: string;
  paymentStatus?: "pending" | "processing" | "completed";
};

type TWinnersListProps = {
  winners: TWinner[];
  isLoading: boolean;
  draggedIndex: number | null;
  dragOverIndex: number | null;
  onDragStart: (index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragEnd: () => void;
  onRemoveClick: (winner: TWinner) => void;
  isSavingDraft: boolean;
  isPublishing: boolean;
  isBusy: boolean;
  onSaveDraft: () => void;
  onPublish: () => void;
};

const WinnersList = ({
  winners,
  isLoading,
  draggedIndex,
  dragOverIndex,
  onDragStart,
  onDragOver,
  onDragEnd,
  onRemoveClick,
  isSavingDraft,
  isPublishing,
  isBusy,
  onSaveDraft,
  onPublish,
}: TWinnersListProps) => {
  return (
    <div className="bg-white border border-neutral-100 rounded-2xl overflow-hidden">
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader size="lg" text="Loading leaderboard..." />
        </div>
      ) : winners.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Trophy size={28} className="text-neutral-300 mb-3" />
          <p className="text-sm font-medium text-neutral-600">No winners yet</p>
          <p className="text-xs text-neutral-400 mt-1">
            Winners will appear here automatically, or you can add them
            manually.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-neutral-100">
          {winners.map((winner, index) => (
            <WinnerCard
              key={winner._id}
              winner={winner}
              index={index}
              isDragging={draggedIndex === index}
              isDragOver={dragOverIndex === index}
              isBusy={isBusy}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDragEnd={onDragEnd}
              onRemoveClick={onRemoveClick}
            />
          ))}
        </div>
      )}

      {/* Footer Actions */}
      {winners.length > 0 && (
        <div className="flex flex-wrap gap-3 justify-end px-5 py-4 border-t border-neutral-100">
          <Button
            label={isSavingDraft ? "Saving..." : "Save Draft"}
            type="button"
            variant="secondary"
            className="py-1.75 w-full md:w-fit"
            onClick={onSaveDraft}
            isLoading={isSavingDraft}
            isDisabled={isBusy}
          />
          <Button
            label={isPublishing ? "Publishing..." : "Publish Leaderboard"}
            type="button"
            variant="primary"
            className="py-1.75 w-full md:w-fit"
            onClick={onPublish}
            isLoading={isPublishing}
            isDisabled={isBusy}
          />
        </div>
      )}
    </div>
  );
};

export default WinnersList;
