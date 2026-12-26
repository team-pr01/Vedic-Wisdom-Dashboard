/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Calendar, Edit, Layers, Plus, Trophy } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useGetAllQuizzesForAdminQuery } from "../../redux/Features/Quiz/quizApi";
import { formatDate } from "../../utils/formatDate";
import Table from "../../components/Reusable/Table/Table";
import Button from "../../components/Reusable/Button/Button";
import AddOrEditQuiz from "../../components/QuizPage/AddOrEditQuiz/AddOrEditQuiz";

const Quiz = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const skip = (page - 1) * limit;

  const [keyword, setKeyword] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [type, setType] = useState<string>("");
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [quizModalType, setQuizModalType] = useState<"add" | "edit">("add");
  const [selectedQuizId, setSelectedQuizId] = useState<string | undefined>(
    undefined,
  );
  
  // const [isLeaderboardPublished, setIsLeaderboardPublished] =
  //   useState<string>("");

  const { data, isLoading, isFetching } = useGetAllQuizzesForAdminQuery({
    skip,
    limit,
    keyword,
    status,
    type,
    // isLeaderboardPublished,
  });

  const quizzes = data?.data?.quizzes || [];

  const quizTheads: any[] = [
    { key: "sl", label: "SL" },
    { key: "name", label: "Quiz Name" },
    { key: "type", label: "Type" },
    { key: "status", label: "Status" },
    { key: "levels", label: "Levels" },
    { key: "prizes", label: "Top Prizes" },
    { key: "deadline", label: "Deadline" },
    { key: "leaderboard", label: "Leaderboard" },
    { key: "createdAt", label: "Created" },
  ];

  const quizTableData = quizzes.map((quiz: any, index: number) => {
    const { currency = "৳" } = quiz?.prize || {};

    const prizeList = [
      { label: "1st", value: quiz?.prize?.firstPrize },
      { label: "2nd", value: quiz?.prize?.secondPrize },
      { label: "3rd", value: quiz?.prize?.thirdPrize },
    ];

    return {
      _id: quiz?._id,

      sl: skip + index + 1,

      name: (
        <div className="max-w-50">
          <p className="font-medium text-neutral-10 font-Inter line-clamp-1">
            {quiz?.name || "—"}
          </p>
        </div>
      ),

      type: (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
            quiz?.type === "paid"
              ? "bg-purple-100 text-purple-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {quiz?.type || "—"}
        </span>
      ),

      status: (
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
      ),

      levels: (
        <Link
          to={`/dashboard/quiz/levels/${quiz?._id}`}
          className="flex items-center gap-1.5 group"
        >
          <Layers size={14} className="text-neutral-45" />
          <span className="text-sm text-neutral-10 group-hover:underline">
            {quiz?.levels?.length || 0} Levels
          </span>
        </Link>
      ),

      prizes: (
        <div className="flex items-center gap-1.5">
          <Trophy size={14} className="text-amber-500 shrink-0" />
          <span className="text-xs text-neutral-10 font-medium">
            {prizeList
              .filter((p) => p.value !== undefined && p.value !== null)
              .map((p) => `${p.label}: ${currency}${p.value}`)
              .join(" • ")}
          </span>
        </div>
      ),

      deadline: (
        <div className="flex items-center gap-1.5">
          <Calendar size={14} className="text-neutral-45" />
          <span className="text-xs text-neutral-10">
            {quiz?.participationDeadline
              ? formatDate(quiz.participationDeadline)
              : "—"}
          </span>
        </div>
      ),

      leaderboard: (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
            quiz?.isLeaderboardPublished
              ? "bg-green-100 text-green-700"
              : "bg-neutral-100 text-neutral-500"
          }`}
        >
          {quiz?.isLeaderboardPublished ? "Published" : "Not Published"}
        </span>
      ),

      createdAt: (
        <div className="flex items-center gap-1.5">
          <Calendar size={14} className="text-neutral-45" />
          <span className="text-xs text-neutral-10">
            {quiz?.createdAt ? formatDate(quiz.createdAt) : "—"}
          </span>
        </div>
      ),
    };
  });

const quizActions = [
  {
    label: "Edit Quiz",
    icon: <Edit className="inline mr-2 size-4" />,
    onClick: (row: any) => {
      setQuizModalType("edit");
      setSelectedQuizId(row?._id);
      setIsQuizModalOpen(true);
    },
  },
  {
    label: "Add Level",
    icon: <Plus className="inline mr-2 size-4" />,
    onClick: (row: any) => {
      navigate(`/dashboard/quiz/level/add/${row?._id}`);
    },
  },
  {
    label: "Leaderboard",
    icon: <Trophy className="inline mr-2 size-4" />,
    onClick: (row: any) => {
      navigate(`/dashboard/quiz/leaderboard/${row?._id}`);
    },
  },
];

  const children = (
    <div className="flex flex-wrap items-center gap-3">
      {/* Status Filter */}
      <select
        value={status}
        onChange={(e) => {
          setStatus(e.target.value);
          setPage(1);
        }}
        className="input input-sm px-3 py-2 border border-neutral-55/60 focus:border-primary-10 transition duration-300 focus:outline-none rounded-md text-sm shadow-sm cursor-pointer"
      >
        <option value="">All Status</option>
        <option value="draft">Draft</option>
        <option value="active">Active</option>
      </select>

      {/* Type Filter */}
      <select
        value={type}
        onChange={(e) => {
          setType(e.target.value);
          setPage(1);
        }}
        className="input input-sm px-3 py-2 border border-neutral-55/60 focus:border-primary-10 transition duration-300 focus:outline-none rounded-md text-sm shadow-sm cursor-pointer"
      >
        <option value="">All Types</option>
        <option value="free">Free</option>
        <option value="paid">Paid</option>
      </select>

      {/* Leaderboard Filter */}
      {/* <select
        value={isLeaderboardPublished}
        onChange={(e) => {
          setIsLeaderboardPublished(e.target.value);
          setPage(1);
        }}
        className="input input-sm px-3 py-2 border border-neutral-55/60 focus:border-primary-10 transition duration-300 focus:outline-none rounded-md text-sm shadow-sm cursor-pointer"
      >
        <option value="">All Leaderboards</option>
        <option value="true">Published</option>
        <option value="false">Not Published</option>
      </select> */}

      {/* Add Quiz */}
      <Button
        label="Add Quiz"
        onClick={() => {
          setQuizModalType("add");
          setSelectedQuizId(undefined);
          setIsQuizModalOpen(true);
        }}
        className="px-3 py-2 flex items-center gap-1.5"
      />
    </div>
  );

  const handleSearch = (k: string) => {
    setKeyword(k);
    setPage(1);
  };

  return (
    <div className="font-Inter flex flex-col min-h-[80vh]">
      <Table<any>
        title={`Quizzes (${data?.data?.meta?.filteredTotal || quizzes?.length || 0})`}
        description="Manage all quizzes available in the platform."
        theads={quizTheads}
        data={quizTableData}
        totalPages={data?.data?.meta?.totalPages || 1}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        isLoading={isLoading || isFetching}
        onSearch={handleSearch}
        limit={limit}
        setLimit={setLimit}
        children={children}
        actions={quizActions}
      />

      {isQuizModalOpen && (
        <AddOrEditQuiz
          isOpen={isQuizModalOpen}
          setIsOpen={setIsQuizModalOpen}
          quizId={selectedQuizId}
          modalType={quizModalType}
        />
      )}
    </div>
  );
};

export default Quiz;
