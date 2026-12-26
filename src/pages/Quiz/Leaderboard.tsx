/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Search,
  Plus,
  User,
  Trash2,
  GripVertical,
  Trophy,
  Award,
  Medal,
  Crown,
  CheckCircle2,
  Users,
} from "lucide-react";
import {
  useGetLeaderboardOfAQuizForAdminQuery,
  usePublishLeaderboardMutation,
  useRemoveWinnerFromLeaderboardMutation,
  useSaveLeaderboardDraftMutation,
} from "../../redux/Features/Quiz/quizProgressApi";
import { useGetAllUsersQuery } from "../../redux/Features/User/userApi";
import { useDebounce } from "../../hooks/useDebounce";
import Button from "../../components/Reusable/Button/Button";
import Loader from "../../components/Reusable/Loader/Loader";
import DeleteConfirmationModal from "../../components/Reusable/DeleteConfirmationModal/DeleteConfirmationModal";

type TWinner = {
  _id: string; // userId
  rank: number;
  name: string;
  profilePicture?: string;
  email?: string;
  totalScore?: number;
  isManual?: boolean;
};

const Leaderboard = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const {
    data,
    isLoading: isLeaderboardLoading,
    isFetching: isLeaderboardFetching,
    refetch,
  } = useGetLeaderboardOfAQuizForAdminQuery(quizId as string, {
    skip: !quizId,
  });

  const quizInfo = data?.data;
  console.log(quizInfo);
  const apiWinners: any[] = quizInfo?.leaderboard || [];
  const isPublished = Boolean(quizInfo?.isLeaderboardPublished);

  // Local winners state (source of truth for UI reorder / manual add / remove)
  const [winners, setWinners] = useState<TWinner[]>([]);

  // Sync from API
  useEffect(() => {
    if (!apiWinners.length) {
      setWinners([]);
      return;
    }

    const normalized: TWinner[] = apiWinners.map((w: any) => ({
      _id: w.userId || w._id,
      rank: w.rank,
      name: w.name || "Unknown",
      email: w.email || "",
      profilePicture: w.profilePicture || undefined,
      totalScore: w.totalScore ?? 0,
      isManual: Boolean(w.isAddedManually),
    }));

    setWinners(normalized);
  }, [apiWinners]);

  // Drag state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Manual-add search
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedKeyword = useDebounce(searchQuery, 300);

  const {
    data: usersData,
    isLoading: isUsersLoading,
    isFetching: isUsersFetching,
  } = useGetAllUsersQuery(
    { keyword: debouncedKeyword },
    { skip: !showAddForm || !debouncedKeyword.trim() },
  );

  const users: any[] = usersData?.data?.data || [];

  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [selectedRank, setSelectedRank] = useState<number>(1);
  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState<boolean>(false);
  const [selectedWinner, setSelectedWinner] = useState<TWinner | null>(null);

  // Mutations
  const [saveLeaderboardDraft, { isLoading: isSavingDraft }] =
    useSaveLeaderboardDraftMutation();
  const [publishLeaderboard, { isLoading: isPublishing }] =
    usePublishLeaderboardMutation();

  const [removeWinner, {isLoading:isRemoving}] = useRemoveWinnerFromLeaderboardMutation();

  // ---------------- Remove winner ----------------
  const handleRemoveWinner = async () => {
    if (!quizId) return;

    // Auto-generated winners cannot be removed
    if (!selectedWinner?.isManual) {
      toast.error("Only manually added winners can be removed");
      return;
    }

    try {
      await removeWinner({ quizId, userId: selectedWinner?._id }).unwrap();
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to remove winner");
      console.error(error);
    }
  };

  const isBusy = isSavingDraft || isPublishing;

  // Update selectedRank default whenever winners change
  useEffect(() => {
    setSelectedRank(winners.length + 1);
  }, [winners.length]);

  // ---------------- Drag handlers ----------------
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    if (
      draggedIndex !== null &&
      dragOverIndex !== null &&
      draggedIndex !== dragOverIndex
    ) {
      setWinners((prev) => {
        const updated = [...prev];
        const [moved] = updated.splice(draggedIndex, 1);
        updated.splice(dragOverIndex, 0, moved);
        return updated.map((w, idx) => ({ ...w, rank: idx + 1 }));
      });
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // ---------------- Manual Add ----------------
  const handleSelectUser = (user: any) => {
    setSelectedUser(user);
    setSearchQuery("");
  };

  const handleAddWinner = () => {
    if (!selectedUser) return;

    // Prevent duplicate
    if (winners.some((w) => w._id === selectedUser._id)) {
      toast.error("This user is already in the leaderboard");
      return;
    }

    const clampedRank = Math.min(
      Math.max(Number(selectedRank) || 1, 1),
      winners.length + 1,
    );

    const newWinner: TWinner = {
      _id: selectedUser._id,
      rank: clampedRank,
      name: selectedUser.name || "Unknown",
      email: selectedUser.email || "",
      profilePicture: selectedUser.profilePicture || undefined,
      totalScore: 0,
      isManual: true,
    };

    setWinners((prev) => {
      const updated = [...prev];
      updated.splice(clampedRank - 1, 0, newWinner);
      return updated.map((w, idx) => ({ ...w, rank: idx + 1 }));
    });

    // Reset form
    setSelectedUser(null);
    setSearchQuery("");
    setShowAddForm(false);
  };

  // ---------------- Save Draft / Publish ----------------
  const buildPayload = () => ({
    leaderboard: winners.map((w, idx) => ({
      userId: w._id,
      rank: idx + 1,
      isAddedManually: Boolean(w.isManual),
    })),
  });

  const handleSaveDraft = async () => {
    if (!quizId) return;
    if (winners.length === 0) {
      toast.error("Leaderboard is empty");
      return;
    }
    try {
      await saveLeaderboardDraft({
        quizId,
        data: buildPayload(),
      }).unwrap();
      toast.success("Leaderboard draft saved");
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save draft");
      console.error(error);
    }
  };

  const handlePublish = async () => {
    if (!quizId) return;
    if (winners.length === 0) {
      toast.error("Leaderboard is empty");
      return;
    }
    try {
      await publishLeaderboard({
        quizId,
        data: buildPayload(),
      }).unwrap();
      toast.success("Leaderboard published successfully");
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to publish leaderboard");
      console.error(error);
    }
  };

  // ---------------- Helpers ----------------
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

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.trim().toLowerCase();
    return users.filter(
      (u: any) =>
        u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q),
    );
  }, [users, searchQuery]);

  const isLoading = isLeaderboardLoading || isLeaderboardFetching;

  return (
    <div className="font-Inter space-y-6 max-w-5xl mx-auto">
      {/* Back */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-10 transition-colors cursor-pointer"
      >
        <ArrowLeft size={16} />
        Back to Quizzes
      </button>

      {/* Header */}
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
              {quizInfo?.totalParticipants} Participants
            </span>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-10 text-white text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={15} />
              Add Winner
            </button>
          </div>
        </div>
      </div>

      {/* Add Winner Form */}
      {showAddForm && (
        <div className="bg-white border border-primary-10/30 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-neutral-900 flex items-center gap-2">
            <User size={15} className="text-primary-10" />
            Add Winner Manually
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search user */}
            <div className="md:col-span-2 relative">
              <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                Search User
              </label>
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-10/30 focus:border-primary-10"
                />
              </div>

              {searchQuery.trim() && (
                <div className="absolute z-20 mt-1 w-full bg-white border border-neutral-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                  {isUsersLoading || isUsersFetching ? (
                    <p className="text-xs text-neutral-400 text-center py-3">
                      Searching...
                    </p>
                  ) : filteredUsers.length === 0 ? (
                    <p className="text-xs text-neutral-400 text-center py-3">
                      No users found
                    </p>
                  ) : (
                    filteredUsers.map((user: any) => (
                      <button
                        key={user?._id}
                        type="button"
                        onClick={() => handleSelectUser(user)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-neutral-50 transition-colors text-left cursor-pointer"
                      >
                        {user?.profilePicture ? (
                          <img
                            src={user.profilePicture}
                            alt={user.name}
                            className="w-8 h-8 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-primary-10/10 text-primary-10 flex items-center justify-center shrink-0">
                            <User size={15} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-neutral-900 truncate">
                            {user?.name}
                          </p>
                          <p className="text-xs text-neutral-500 truncate">
                            {user?.email}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Rank */}
            <div>
              <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                Rank Position
              </label>
              <input
                type="number"
                min={1}
                max={winners.length + 1}
                value={selectedRank}
                onChange={(e) => setSelectedRank(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-10/30 focus:border-primary-10"
              />
            </div>
          </div>

          {/* Selected user preview */}
          {selectedUser && (
            <div className="flex items-center justify-between gap-3 bg-primary-10/5 border border-primary-10/20 rounded-lg p-3">
              <div className="flex items-center gap-3 min-w-0">
                {selectedUser.profilePicture ? (
                  <img
                    src={selectedUser.profilePicture}
                    alt={selectedUser.name}
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-primary-10 text-white flex items-center justify-center shrink-0">
                    <User size={16} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 truncate">
                    {selectedUser.name}
                  </p>
                  <p className="text-xs text-neutral-500 truncate">
                    {selectedUser.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="text-xs text-neutral-500 hover:text-neutral-700 px-2 py-1 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddWinner}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-10 text-white text-xs font-medium hover:opacity-90 cursor-pointer"
                >
                  <CheckCircle2 size={13} />
                  Add at Rank #{selectedRank}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Winners List */}
      <div className="bg-white border border-neutral-100 rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader size="lg" text="Loading leaderboard..." />
          </div>
        ) : winners.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Trophy size={28} className="text-neutral-300 mb-3" />
            <p className="text-sm font-medium text-neutral-600">
              No winners yet
            </p>
            <p className="text-xs text-neutral-400 mt-1">
              Winners will appear here automatically, or you can add them
              manually.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {winners.map((winner, index) => {
              const badge = getRankBadge(winner.rank);
              const BadgeIcon = badge.icon;
              const isDragging = draggedIndex === index;
              const isDragOver = dragOverIndex === index;

              return (
                <div
                  key={winner._id}
                  draggable={!isBusy}
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`flex items-center gap-3 px-5 py-4 transition-all ${
                    isBusy
                      ? "cursor-not-allowed opacity-80"
                      : "cursor-grab active:cursor-grabbing"
                  } ${isDragging ? "opacity-50 bg-neutral-50" : "bg-white"} ${
                    isDragOver && draggedIndex !== index
                      ? "border-t-2 border-primary-10"
                      : ""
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
                    <p className="text-xs text-neutral-500 truncate">
                      {winner.email}
                    </p>
                  </div>

                  {/* Score */}
                  {winner.totalScore !== undefined && (
                    <div className="text-right shrink-0 mr-2">
                      <p className="text-sm font-semibold text-neutral-900">
                        {winner.totalScore}
                      </p>
                      <p className="text-[10px] text-neutral-400 uppercase">
                        Score
                      </p>
                    </div>
                  )}

                  {/* Remove */}
                  {/* Remove (only for manual winners) */}
                  {winner.isManual ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWinner(winner);
                        setShowDeleteConfirmationModal(true);
                      }}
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
              );
            })}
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
              onClick={handleSaveDraft}
              isLoading={isSavingDraft}
              isDisabled={isBusy}
            />
            <Button
              label={isPublishing ? "Publishing..." : "Publish Leaderboard"}
              type="button"
              variant="primary"
              className="py-1.75 w-full md:w-fit"
              onClick={handlePublish}
              isLoading={isPublishing}
              isDisabled={isBusy}
            />
          </div>
        )}
      </div>

      {/* Helper note */}
      {winners.length > 0 && (
        <p className="text-xs text-neutral-400 text-center">
          Tip: Drag rows to reorder winners. Ranks update automatically. Click{" "}
          <span className="font-medium text-neutral-500">
            Publish Leaderboard
          </span>{" "}
          to lock the final order.
        </p>
      )}

      {showDeleteConfirmationModal && (
        <DeleteConfirmationModal
          onClose={() => setShowDeleteConfirmationModal(false)}
          onConfirm={handleRemoveWinner}
          isLoading={isRemoving}
        />
      )}
    </div>
  );
};

export default Leaderboard;
