/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  HelpCircle,
  Award,
  ChevronDown,
  ChevronUp,
  ListChecks,
  Calendar,
  Globe,
  Trophy,
  Pencil,
} from "lucide-react";
import {
  useGetLevelsByQuizIdQuery,
  useGetQuizQuestionsByLevelNoQuery,
} from "../../redux/Features/Quiz/quizApi";
import { formatDate } from "../../utils/formatDate";
import Loader from "../../components/Reusable/Loader/Loader";

const Levels = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isFetching } = useGetLevelsByQuizIdQuery(
    quizId as string,
  );

  const quiz = data?.data;
  const levels = quiz?.levels || [];

  const [expandedLevel, setExpandedLevel] = useState<number | null>(null);

  const toggleLevel = (levelNo: number) => {
    setExpandedLevel((prev) => (prev === levelNo ? null : levelNo));
  };

  if (isLoading || isFetching) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader size="lg" text="Loading quiz levels..." />
      </div>
    );
  }

  return (
    <div className="font-Inter space-y-6 max-w-5xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-10 transition-colors cursor-pointer"
      >
        <ArrowLeft size={16} />
        Back to Quizzes
      </button>

      {/* Quiz Summary */}
      <div className="bg-white border border-neutral-100 rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 font-Inter">
              {quiz?.quizName || "Quiz"}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                  quiz?.status === "active"
                    ? "bg-green-100 text-green-700"
                    : quiz?.status === "draft"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-neutral-100 text-neutral-500"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    quiz?.status === "active"
                      ? "bg-green-500"
                      : quiz?.status === "draft"
                        ? "bg-yellow-500"
                        : "bg-neutral-400"
                  }`}
                />
                {quiz?.status || "—"}
              </span>

              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                  quiz?.type === "paid"
                    ? "bg-purple-100 text-purple-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {quiz?.type || "—"}
              </span>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-600">
                <ListChecks size={12} />
                {levels.length} Levels
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 text-xs text-neutral-500">
            {quiz?.participationDeadline && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} />
                Deadline: {formatDate(quiz.participationDeadline)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Globe size={13} />
              Leaderboard:{" "}
              {quiz?.isLeaderboardPublished ? "Published" : "Not Published"}
            </span>
          </div>
        </div>

        {/* Prize summary */}
        {quiz?.prize && (
          <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-4 text-xs text-neutral-600">
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-600">
              <Trophy size={14} />
              Prizes:
            </span>
            <span>
              1st: {quiz.prize.currency}
              {quiz.prize.firstPrize ?? 0}
            </span>
            <span>
              2nd: {quiz.prize.currency}
              {quiz.prize.secondPrize ?? 0}
            </span>
            <span>
              3rd: {quiz.prize.currency}
              {quiz.prize.thirdPrize ?? 0}
            </span>
          </div>
        )}
      </div>

      {/* Levels List */}
      <div className="space-y-3">
        {levels.length === 0 ? (
          <div className="bg-white border border-neutral-100 rounded-2xl p-10 text-center">
            <p className="text-sm text-neutral-500">
              No levels found for this quiz.
            </p>
          </div>
        ) : (
          levels.map((level: any) => {
            const isOpen = expandedLevel === level.no;

            return (
              <div
                key={level._id || level.no}
                className="bg-white border border-neutral-100 rounded-xl overflow-hidden transition-shadow hover:shadow-sm"
              >
                {/* Level Header */}
                <div className="w-full flex items-center justify-between gap-4 px-5 py-4 hover:bg-neutral-50/50 transition-colors">
                  {/* Left clickable area (toggles expand) */}
                  <button
                    type="button"
                    onClick={() => toggleLevel(level.no)}
                    className="flex-1 flex items-center gap-3 min-w-0 text-left cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary-10/10 text-primary-10 flex items-center justify-center font-bold text-sm shrink-0">
                      {level.no}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 truncate">
                        {level.name || `Level ${level.no}`}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-neutral-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} />
                          {level.duration} mins
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Award size={12} />
                          Passing: {level.passingScore}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <HelpCircle size={12} />
                          {level.totalQuestions} Questions
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Right actions: Edit + Expand */}
                  <div className="flex items-center gap-1 shrink-0">
                    {/* Edit Level */}
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/dashboard/quiz/level/update/${quizId}?levelNo=${level.no}`,
                        )
                      }
                      className="p-2 text-neutral-400 hover:text-primary-10 hover:bg-primary-10/10 rounded-lg transition-colors cursor-pointer"
                      title="Edit Level"
                      aria-label={`Edit level ${level.no}`}
                    >
                      <Pencil size={16} />
                    </button>

                    {/* Expand/Collapse */}
                    <button
                      type="button"
                      onClick={() => toggleLevel(level.no)}
                      className="p-2 text-neutral-400 hover:text-neutral-700 rounded-lg transition-colors cursor-pointer"
                      title={isOpen ? "Collapse" : "Expand"}
                      aria-label={isOpen ? "Collapse level" : "Expand level"}
                    >
                      {isOpen ? (
                        <ChevronUp size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Questions */}
                {isOpen && (
                  <LevelQuestions
                    quizId={quizId as string}
                    levelNo={level.no}
                  />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* ---------------- Level Questions Subcomponent ---------------- */
const LevelQuestions = ({
  quizId,
  levelNo,
}: {
  quizId: string;
  levelNo: number;
}) => {
  const { data, isLoading } = useGetQuizQuestionsByLevelNoQuery({
    quizId,
    levelNo,
  });

  const level = data?.data;

  if (isLoading) {
    return (
      <div className="px-5 pb-5 pt-2 border-t border-neutral-100 flex justify-center py-6">
        <Loader size="md" text="Loading questions..." />
      </div>
    );
  }

  const questions = level?.questions || [];

  if (questions.length === 0) {
    return (
      <div className="px-5 pb-5 pt-2 border-t border-neutral-100">
        <p className="text-xs text-neutral-400 py-3 text-center">
          No questions added to this level yet.
        </p>
      </div>
    );
  }

  return (
    <div className="px-5 pb-5 pt-2 border-t border-neutral-100 space-y-4">
      {questions.map((q: any, index: number) => (
        <div
          key={q._id || index}
          className="rounded-lg border border-neutral-100 p-4 bg-neutral-50/40"
        >
          {/* Question */}
          <div className="flex items-start gap-2">
            <span className="w-6 h-6 rounded-full bg-primary-10 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {index + 1}
            </span>
            <p className="text-sm font-medium text-neutral-800 leading-relaxed">
              {q.question}
            </p>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 ml-8">
  {(q.options || []).map((option: string, optIdx: number) => {
    const isCorrect = q.correctAnswer === optIdx;

    return (
      <div
        key={optIdx}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
          isCorrect
            ? "bg-primary-10 border-primary-10 text-white font-medium shadow-sm"
            : "bg-white border-neutral-200 text-neutral-600"
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
            isCorrect
              ? "bg-white/20 text-white"
              : "bg-neutral-100 text-neutral-500"
          }`}
        >
          {String.fromCharCode(65 + optIdx)}
        </span>

        <span className="break-words">{option}</span>

        {isCorrect && (
          <CheckCircle2
            size={14}
            className="ml-auto text-white shrink-0"
          />
        )}
      </div>
    );
  })}
</div>
        </div>
      ))}
    </div>
  );
};

export default Levels;
