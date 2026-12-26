/* eslint-disable @typescript-eslint/no-explicit-any */
import { Plus, Trophy, Users } from "lucide-react";

type TLeaderboardHeaderProps = {
  quizInfo: any;
  isPublished: boolean;
  totalWinners: number;
  isBusy: boolean;
  showAddForm: boolean;
  onToggleAddForm: () => void;
};

const LeaderboardHeader = ({
  quizInfo,
  isPublished,
  totalWinners,
  isBusy,
  showAddForm,
  onToggleAddForm,
}: TLeaderboardHeaderProps) => {
  return (
    <div className="bg-white border border-neutral-100 rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Trophy size={22} className="text-amber-500" />
            <h1 className="text-2xl font-bold text-neutral-900">
              {quizInfo?.quizName
                ? `${quizInfo.quizName} — Leaderboard`
                : "Quiz Leaderboard"}
            </h1>
          </div>
          <p className="text-sm text-neutral-500 mt-1">
            Manage winners and reorder the leaderboard by dragging items.
          </p>

          {/* Status badges */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                isPublished
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPublished ? "bg-green-500" : "bg-yellow-500"
                }`}
              />
              {isPublished ? "Published" : "Not Published"}
            </span>

            {quizInfo?.totalCompleted !== undefined && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-600">
                <Users size={12} />
                {quizInfo.totalCompleted} Completed
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 text-neutral-600 text-xs font-medium">
            <Users size={13} />
            {quizInfo?.totalParticipants ?? totalWinners} Participants
          </span>

          <button
            type="button"
            onClick={onToggleAddForm}
            disabled={isBusy}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              showAddForm
                ? "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                : "bg-primary-10 text-white hover:opacity-90"
            }`}
          >
            <Plus size={15} />
            {showAddForm ? "Close" : "Add Winner"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardHeader;