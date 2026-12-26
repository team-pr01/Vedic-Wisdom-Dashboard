/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft } from "lucide-react";
import {
  useGetLeaderboardOfAQuizForAdminQuery,
  usePublishLeaderboardMutation,
  useRemoveWinnerFromLeaderboardMutation,
  useSaveLeaderboardDraftMutation,
} from "../../redux/Features/Quiz/quizProgressApi";
import { useGetAllUsersQuery } from "../../redux/Features/User/userApi";
import { useDebounce } from "../../hooks/useDebounce";
import DeleteConfirmationModal from "../../components/Reusable/DeleteConfirmationModal/DeleteConfirmationModal";
import type { TWinner } from "../../components/QuizPage/LeaderboardPage/WinnersList/WinnersList";
import WinnersList from "../../components/QuizPage/LeaderboardPage/WinnersList/WinnersList";
import AddWinnerForm from "../../components/QuizPage/LeaderboardPage/AddWinnerForm/AddWinnerForm";
import LeaderboardHeader from "../../components/QuizPage/LeaderboardPage/LeaderboardHeader/LeaderboardHeader";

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
  const apiWinners: any[] = quizInfo?.leaderboard || [];
  const isPublished = Boolean(quizInfo?.isLeaderboardPublished);

  const [winners, setWinners] = useState<TWinner[]>([]);

  useEffect(() => {
    if (!apiWinners.length) {
      setWinners([]);
      return;
    }
    const normalized: TWinner[] = apiWinners.map((w: any) => ({
      _id: w.userId || w._id,
      progressId: w.progressId,
      rank: w.rank,
      name: w.name || "Unknown",
      email: w.email || "",
      phoneNumber: w.phoneNumber || "",
      profilePicture: w.profilePicture || undefined,
      totalScore: w.totalScore ?? 0,
      isManual: Boolean(w.isAddedManually),
      prizeAmount: w.prizeAmount ?? 0,
      prizeAmountWon: w.prizeAmountWon ?? 0,
      coinAmountWon: w.coinAmountWon ?? 0,
      isRewardClaimed: Boolean(w.isRewardClaimed),
      rewardClaimMethod: w.rewardClaimMethod ?? null,
      paymentDetails: w.paymentDetails ?? null,
      rewardClaimedAt: w.rewardClaimedAt ?? null,
      paymentStatus: w.paymentStatus ?? null,
    }));
    setWinners(normalized);
  }, [apiWinners]);

  // Drag state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Manual-add state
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

  // Remove confirmation state
  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState<boolean>(false);
  const [selectedWinner, setSelectedWinner] = useState<TWinner | null>(null);

  // Mutations
  const [saveLeaderboardDraft, { isLoading: isSavingDraft }] =
    useSaveLeaderboardDraftMutation();
  const [publishLeaderboard, { isLoading: isPublishing }] =
    usePublishLeaderboardMutation();
  const [removeWinner, { isLoading: isRemoving }] =
    useRemoveWinnerFromLeaderboardMutation();

  const isBusy = isSavingDraft || isPublishing;

  // Default rank = next position
  useEffect(() => {
    setSelectedRank(winners.length + 1);
  }, [winners.length]);

  // Drag handlers
  const handleDragStart = (index: number) => setDraggedIndex(index);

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

  // Manual add
  const handleSelectUser = (user: any) => {
    setSelectedUser(user);
    setSearchQuery("");
  };

  const handleAddWinner = () => {
    if (!selectedUser) return;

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

    setSelectedUser(null);
    setSearchQuery("");
    setShowAddForm(false);
  };

  // Save / Publish
  const buildPayload = () => ({
    leaderboard: winners.map((w, idx) => ({
      userId: w._id,
      rank: idx + 1,
      isAddedManually: Boolean(w.isManual),
    })),
  });

  const handleSaveDraft = async () => {
    if (!quizId) return;
    if (winners.length === 0) return toast.error("Leaderboard is empty");
    try {
      await saveLeaderboardDraft({
        quizId,
        data: buildPayload(),
      }).unwrap();
      toast.success("Leaderboard draft saved");
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save draft");
    }
  };

  const handlePublish = async () => {
    if (!quizId) return;
    if (winners.length === 0) return toast.error("Leaderboard is empty");
    try {
      await publishLeaderboard({
        quizId,
        data: buildPayload(),
      }).unwrap();
      toast.success("Leaderboard published successfully");
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to publish leaderboard");
    }
  };

  // Remove (manual only)
  const handleRemoveWinner = async () => {
    if (!quizId || !selectedWinner) return;

    if (!selectedWinner.isManual) {
      toast.error("Only manually added winners can be removed");
      return;
    }

    try {
      await removeWinner({ quizId, userId: selectedWinner._id }).unwrap();
      toast.success(`${selectedWinner.name} removed from leaderboard`);
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to remove winner");
    }
  };

  const handleRemoveClick = (winner: TWinner) => {
    setSelectedWinner(winner);
    setShowDeleteConfirmationModal(true);
  };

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

      <LeaderboardHeader
        quizInfo={quizInfo}
        isPublished={isPublished}
        totalWinners={winners.length}
        isBusy={isBusy}
        showAddForm={showAddForm}
        onToggleAddForm={() => setShowAddForm((p) => !p)}
      />

      {showAddForm && (
        <AddWinnerForm
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isUsersLoading={isUsersLoading}
          isUsersFetching={isUsersFetching}
          users={users}
          selectedUser={selectedUser}
          onSelectUser={handleSelectUser}
          onClearSelectedUser={() => setSelectedUser(null)}
          selectedRank={selectedRank}
          onRankChange={setSelectedRank}
          maxRank={winners.length + 1}
          onAddWinner={handleAddWinner}
        />
      )}

      <WinnersList
        winners={winners}
        isLoading={isLoading}
        draggedIndex={draggedIndex}
        dragOverIndex={dragOverIndex}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onRemoveClick={handleRemoveClick}
        isSavingDraft={isSavingDraft}
        isPublishing={isPublishing}
        isBusy={isBusy}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
      />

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
