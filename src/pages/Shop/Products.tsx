/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import Table from "../../components/Reusable/Table/Table";
import { Eye } from "lucide-react";
import Button from "../../components/Reusable/Button/Button";
import toast from "react-hot-toast";
import DeleteConfirmationModal from "../../components/Reusable/DeleteConfirmationModal/DeleteConfirmationModal";
import {
  useDeleteProductMutation,
  useGetAllProductsForAdminQuery,
} from "../../redux/Features/Shop/productsApi";
import type { TProduct } from "../../types/product.types";
import Category from "../../components/Shared/Category/Category";
import { useGetAllCategoriesByAreaNameQuery } from "../../redux/Features/Categories/categoriesApi";
import AddOrEditProduct from "../../components/ShopPage/ProductsSection/AddOrEditProduct/AddOrEditProduct";
import { frontendWebsiteUrl } from "../../constants/frontendWebsiteUrl";
import { MdOutlineReportProblem } from "react-icons/md";
import ProductReports from "../../components/ShopPage/ProductsSection/ProductReports/ProductReports";

const Products = () => {
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const skip = (page - 1) * limit;
  const [keyword, setKeyword] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [modalType, setModalType] = useState<string>("add");
  const [isAddOrEditProductModalOpen, setIsAddOrEditProductModalOpen] =
    useState<boolean>(false);
  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState<boolean>(false);
  const [isViewReportsModalOpen, setIsViewReportsModalOpen] =
    useState<boolean>(false);
  const [productReports, setProductReports] =
    useState<any>([]);
  const [productId, setProductId] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useGetAllProductsForAdminQuery({
    skip,
    limit,
    keyword,
    category,
    status,
  });

  const { data: categories } = useGetAllCategoriesByAreaNameQuery("Product");

  const [deleteProduct] = useDeleteProductMutation();

  const handleDeleteProduct = async () => {
    try {
      await toast.promise(deleteProduct(productId as string).unwrap(), {
        loading: "Loading...",
        success: "Product deleted successfully!",
        error: "Failed to delete product. Please try again.",
      });
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  const productTheads: any[] = [
    { key: "sl", label: "SL" },
    { key: "image", label: "Image" },
    { key: "name", label: "Name" },
    { key: "category", label: "Category" },
    { key: "price", label: "Price" },
    { key: "rating", label: "Rating" },
    { key: "soldCount", label: "Sold" },
    { key: "totalClicks", label: "Clicks" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" },
  ];

  const products = data?.data?.products || [];

  const getStatusConfig = (status?: string) => {
    switch (status) {
      case "approved":
        return {
          label: "Approved",
          className: "bg-green-100 text-green-700",
        };
      case "rejected":
        return {
          label: "Rejected",
          className: "bg-red-100 text-red-700",
        };
      case "pending":
        return {
          label: "Pending",
          className: "bg-yellow-100 text-yellow-700",
        };
      default:
        return {
          label: "Pending",
          className: "bg-yellow-100 text-yellow-700",
        };
    }
  };

  const productTableData = products?.map((item: TProduct, index: number) => {
    const statusConfig = getStatusConfig(item.status);

    return {
      _id: item._id,
      reports: item.reports,

      sl: index + 1,

      image: (
        <img
          src={item?.imageUrls?.[0] || "/placeholder-image.jpg"}
          alt={item.name}
          className="w-12 h-12 rounded-lg object-cover cursor-pointer hover:opacity-90 transition-opacity"
          onClick={() => setPreviewImage(item?.imageUrls?.[0])}
        />
      ),

      name: (
        <p className="font-medium text-neutral-10 font-Inter line-clamp-2 max-w-50">
          {item.name}
        </p>
      ),

      category: (
        <span className="px-2.5 py-1 bg-primary-10/10 text-primary-10 text-xs font-medium rounded-full capitalize">
          {item.category}
        </span>
      ),

      price: (
        <div className="flex flex-col">
          {item.discountedPrice ? (
            <>
              <span className="text-sm font-semibold text-green-600">
                {item.priceCurrency} {item.discountedPrice}
              </span>
              <span className="text-xs text-neutral-45 line-through">
                {item.priceCurrency} {item.basePrice}
              </span>
            </>
          ) : (
            <span className="text-sm font-semibold text-neutral-10">
              {item.priceCurrency} {item.basePrice}
            </span>
          )}
        </div>
      ),

      rating: (
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-yellow-500">★</span>
          <span className="text-sm text-neutral-10">
            {item.rating?.toFixed(1) || "—"}
          </span>
        </div>
      ),

      soldCount: (
        <span className="text-sm text-neutral-45">
          {item.soldCount?.toLocaleString() || 0}
        </span>
      ),

      totalClicks: (
        <span className="text-sm text-neutral-45">
          {item.totalClicks?.toLocaleString() || 0}
        </span>
      ),

      status: (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.className}`}
        >
          {statusConfig.label}
        </span>
      ),

      actions: (
        <a
          href={`${frontendWebsiteUrl}//dashboard/vedic-shop/${item?._id}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary-10 bg-primary-10/10 rounded-lg hover:bg-primary-10/20 transition-colors cursor-pointer"
        >
          <Eye size={14} />
          View Details
        </a>
      ),
    };
  });

  const children = (
    <div className="flex items-center gap-3">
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
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
      </select>

      {/* Category Filter */}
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

      <Category areaName="Product" />
      <Button
        label="Add Product"
        onClick={() => {
          setModalType("add");
          setIsAddOrEditProductModalOpen(true);
        }}
        className="px-3 py-2"
      />
    </div>
  );

  const handleSearch = (k: string) => {
    setKeyword(k);
    setPage(1);
  };

  const productActions: any[] = [
  {
    label: "View Reports",
    icon: <MdOutlineReportProblem className="inline mr-2 size-4" />,
    onClick: (row: any) => {
      setProductReports(row?.reports)
      setIsViewReportsModalOpen(true)
    },
  },
];

  return (
    <div>
      <Table<any>
        title={`Products (${data?.data?.meta?.filteredTotal || 0})`}
        description="Manage all your products here. You can add, edit, and delete products from this page."
        theads={productTheads}
        data={productTableData}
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
          setProductId(row?._id);
          setIsAddOrEditProductModalOpen(true);
        }}
        onDeleteItem={(row: any) => {
          console.log(row);
          setProductId(row?._id);
          setShowDeleteConfirmationModal(true);
        }}
        actions={productActions}
      />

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

      {isAddOrEditProductModalOpen && (
        <AddOrEditProduct
          isAddOrEditProductModalOpen={isAddOrEditProductModalOpen}
          setIsAddOrEditProductModalOpen={setIsAddOrEditProductModalOpen}
          modalType={modalType}
          setModalType={setModalType}
          productId={productId as string}
          categories={categories?.data || []}
        />
      )}

      {isViewReportsModalOpen && (
        <ProductReports
          isModalOpen={isViewReportsModalOpen}
          setIsModalOpen={setIsViewReportsModalOpen}
          reports={productReports}
        />
      )}

      {showDeleteConfirmationModal && (
        <DeleteConfirmationModal
          onClose={() => setShowDeleteConfirmationModal(false)}
          onConfirm={handleDeleteProduct}
        />
      )}
    </div>
  );
};

export default Products;
