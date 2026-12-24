/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import Category from "../../components/Shared/Category/Category";
import toast from "react-hot-toast";
import Button from "../../components/Reusable/Button/Button";
import Table from "../../components/Reusable/Table/Table";
import { useGetAllCategoriesByAreaNameQuery } from "../../redux/Features/Categories/categoriesApi";
import DeleteConfirmationModal from "../../components/Reusable/DeleteConfirmationModal/DeleteConfirmationModal";
import type { TNews } from "../../types/news.types";
import {
  useDeleteNewsMutation,
  useGetAllNewsQuery,
  useToggleTrendingNewsMutation,
} from "../../redux/Features/News/newsApi";
import {
  Image,
  ThumbsUp,
  Calendar,
  Globe,
  TrendingUp,
} from "lucide-react";
import { formatDate } from "../../utils/formatDate";
import AddOrEditNews from "../../components/NewsPage/AddOrEditNews/AddOrEditNews";

const News = () => {
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const skip = (page - 1) * limit;
  const [keyword, setKeyword] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [isTrending, setIsTrending] = useState<string>("");
  const [modalType, setModalType] = useState<string>("add");
  const [isAddOrEditNewsModalOpen, setIsAddOrEditNewsModalOpen] =
    useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState<boolean>(false);
  const [newsId, setNewsId] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useGetAllNewsQuery({
    skip,
    limit,
    keyword,
    category,
    isTrending,
    languageCode: "en",
  });

  const { data: categories } = useGetAllCategoriesByAreaNameQuery("News");

  const [deleteNews] = useDeleteNewsMutation();
  const [toggleTrendingNews] = useToggleTrendingNewsMutation();

  const handleDeleteNews = async () => {
    try {
      await toast.promise(deleteNews(newsId as string).unwrap(), {
        loading: "Loading...",
        success: "News deleted successfully!",
        error: "Failed to delete news. Please try again.",
      });
    } catch (err) {
      console.error("Error deleting news:", err);
    }
  };

  const handleToggleTrending = async (row: any) => {
    try {
      await toast.promise(toggleTrendingNews(row?._id as string).unwrap(), {
        loading: "Updating trending status...",
        success: "Trending status updated successfully!",
        error: "Failed to update trending status.",
      });
    } catch (err) {
      console.error("Error toggling trending:", err);
    }
  };

  const newsTheads: any[] = [
    { key: "sl", label: "SL" },
    { key: "image", label: "Image" },
    { key: "title", label: "Title" },
    { key: "category", label: "Category" },
    { key: "language", label: "Language" },
    { key: "stats", label: "Stats" },
    { key: "createdAt", label: "Created" },
  ];

  const news = data?.data?.news || [];

  const newsTableData = news?.map((newsItem: TNews, index: number) => {
    return {
      _id: newsItem?._id,

      sl: index + 1,

      image: (
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-neutral-50">
          {newsItem?.imageUrl ? (
            <img
              src={newsItem.imageUrl}
              alt={newsItem?.title || "News"}
              className="w-full h-full object-cover cursor-pointer"
              onClick={() => setPreviewImage(newsItem?.imageUrl)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Image size={20} className="text-neutral-400" />
            </div>
          )}
        </div>
      ),

      title: (
        <div className="max-w-62.5">
          <div className="flex items-center gap-1.5">
            <p className="font-medium text-neutral-10 font-Inter line-clamp-2">
              {newsItem?.title || "—"}
            </p>
            {newsItem?.isTrending && (
              <span title="Trending">
                <TrendingUp size={14} className="text-amber-500 shrink-0" />
              </span>
            )}
          </div>
          {newsItem?.tags && newsItem.tags.length > 0 && (
            <div className="flex items-center gap-1 mt-1">
              {newsItem.tags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="text-xs text-neutral-45 bg-neutral-50 px-1.5 py-0.5 rounded"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      ),

      category: (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-10/10 text-primary-10 capitalize">
          {newsItem?.category || "Uncategorized"}
        </span>
      ),

      language: (
        <div className="flex items-center gap-1.5">
          <Globe size={14} className="text-neutral-45" />
          <span className="text-sm text-neutral-10">
            {newsItem?.languages?.length} language
            {newsItem?.languages?.length !== 1 ? "s" : ""}
          </span>
        </div>
      ),

      stats: (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <ThumbsUp size={14} className="text-neutral-45" />
            <span className="text-xs text-neutral-10">
              {newsItem?.likes || 0} likes
            </span>
          </div>
        </div>
      ),

      createdAt: (
        <div className="flex items-center gap-1.5">
          <Calendar size={14} className="text-neutral-45" />
          <span className="text-xs text-neutral-10">
            {newsItem?.createdAt ? formatDate(newsItem.createdAt) : "—"}
          </span>
        </div>
      ),
    };
  });

  const children = (
    <div className="flex items-center gap-3">
      {/* Trending Filter Dropdown */}
      <select
        value={isTrending}
        onChange={(e) => {
          setIsTrending(e.target.value);
          setPage(1);
        }}
        className="input input-sm px-3 py-2 border border-neutral-55/60 focus:border-primary-10 transition duration-300 focus:outline-none rounded-md text-sm shadow-sm cursor-pointer"
      >
        <option value="">All News</option>
        <option value="true">Trending News</option>
      </select>

      {/* Category Filter Dropdown */}
      <select
        value={category ?? ""}
        onChange={(e) => {
          setCategory(e.target.value);
          setPage(1);
        }}
        className="input input-sm px-3 py-2 border border-neutral-55/60 focus:border-primary-10 transition duration-300 focus:outline-none rounded-md text-sm shadow-sm cursor-pointer"
      >
        <option value="">Select Category </option>
        {categories?.data?.map((category: any) => (
          <option key={category?.category} value={category?.category}>
            {category?.category}
          </option>
        ))}
      </select>

      <Category areaName="News" />
      <Button
        label="Add News"
        onClick={() => {
          setModalType("add");
          setIsAddOrEditNewsModalOpen(true);
        }}
        className="px-3 py-2"
      />
    </div>
  );

  const handleSearch = (k: string) => {
    setKeyword(k);
    setPage(1);
  };

  return (
    <div>
      <Table<any>
        title={`All News (${news?.length || 0})`}
        description="Manage all news"
        theads={newsTheads}
        data={newsTableData}
        totalPages={data?.data?.meta?.totalPages || 1}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        isLoading={isLoading || isFetching}
        onSearch={handleSearch}
        limit={limit}
        setLimit={setLimit}
        children={children}
        onEditItem={(row: any) => {
          setModalType("edit");
          setNewsId(row?._id);
          setIsAddOrEditNewsModalOpen(true);
        }}
        onDeleteItem={(row: any) => {
          setNewsId(row?._id);
          setShowDeleteConfirmationModal(true);
        }}
        actions={[
          {
            label: "Toggle Trending",
            onClick: (row: any) => handleToggleTrending(row),
            icon: <TrendingUp size={14} />,
          },
        ]}
      />

      {isAddOrEditNewsModalOpen && (
        <AddOrEditNews
          isAddOrEditNewsModalOpen={isAddOrEditNewsModalOpen}
          setIsAddOrEditNewsModalOpen={setIsAddOrEditNewsModalOpen}
          modalType={modalType}
          setModalType={setModalType}
          newsId={newsId as string}
          categories={categories?.data || []}
        />
      )}

      {showDeleteConfirmationModal && (
        <DeleteConfirmationModal
          onClose={() => setShowDeleteConfirmationModal(false)}
          onConfirm={handleDeleteNews}
        />
      )}

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="preview"
            className="max-h-[90%] max-w-[90%] rounded-lg"
          />
        </div>
      )}
    </div>
  );
};

export default News;