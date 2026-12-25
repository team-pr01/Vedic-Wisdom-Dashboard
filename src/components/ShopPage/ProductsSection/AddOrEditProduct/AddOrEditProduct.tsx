/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import {
  useAddProductMutation,
  useGetSingleProductByIdQuery,
  useUpdateProductMutation,
} from "../../../../redux/Features/Shop/productsApi";
import type { TCategories } from "../../../Shared/Category/Category";
import toast from "react-hot-toast";
import Modal from "../../../Reusable/Modal/Modal";
import Loader from "../../../Reusable/Loader/Loader";
import TextInput from "../../../Reusable/TextInput/TextInput";
import SelectDropdown from "../../../Reusable/SelectDropdown/SelectDropdown";
import FileUploadInput from "../../../Reusable/FileUploadInput/FileUploadInput";
import Button from "../../../Reusable/Button/Button";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import Textarea from "../../../Reusable/TextArea/TextArea";
import { X } from "lucide-react";

type TFormData = {
  name: string;
  category: string;
  description: string;
  priceCurrency: string;
  basePrice: string;
  discountedPrice: string;
  rating?: string;
  soldCount?: string;
  status: string;
  rejectionReason?: string;
  files?: any;
};

type TAddOrEditProductProps = {
  isAddOrEditProductModalOpen: boolean;
  setIsAddOrEditProductModalOpen: any;
  modalType: string;
  setModalType: (value: string) => void;
  productId?: string;
  categories: TCategories[];
};

const STATUS_OPTIONS = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

const AddOrEditProduct: React.FC<TAddOrEditProductProps> = ({
  isAddOrEditProductModalOpen,
  setIsAddOrEditProductModalOpen,
  modalType,
  setModalType,
  productId,
  categories,
}) => {
  const { data, isLoading: isSingleProductLoading } =
    useGetSingleProductByIdQuery(productId, {
      skip: modalType === "add" || !isAddOrEditProductModalOpen || !productId,
    });

  const [description, setDescription] = useState<string>("");
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [removedImages, setRemovedImages] = useState<string[]>([]);

  const [addProduct, { isLoading: isAdding }] = useAddProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TFormData>({
    defaultValues: {
      status: "pending",
      rejectionReason: "",
    },
  });

  const selectedStatus = watch("status");

  useEffect(() => {
    const singleProductData = data?.data || {};
    if (modalType === "edit" && singleProductData) {
      setValue("name", singleProductData?.name || "");
      setValue("category", singleProductData?.category || "");
      setValue("priceCurrency", singleProductData?.priceCurrency || "");
      setValue("basePrice", singleProductData?.basePrice || "");
      setValue("discountedPrice", singleProductData?.discountedPrice || "");
      setValue("rating", singleProductData?.rating || "");
      setValue("soldCount", singleProductData?.soldCount || "");
      setValue("status", singleProductData?.status || "pending");
      setValue(
        "rejectionReason",
        singleProductData?.rejectionReason || ""
      );
      setDescription(singleProductData?.description || "");
      setExistingImages(singleProductData?.imageUrls || []);
      setRemovedImages([]);
    } else {
      reset({ status: "pending", rejectionReason: "" });
      setDescription("");
      setExistingImages([]);
      setRemovedImages([]);
    }
  }, [modalType, data, reset, setValue]);

  const handleRemoveExistingImage = (imageUrl: string) => {
    setExistingImages((prev) => prev.filter((img) => img !== imageUrl));
    setRemovedImages((prev) =>
      prev.includes(imageUrl) ? prev : [...prev, imageUrl]
    );
  };

  const handleSubmitProduct = async (formDataValues: TFormData) => {
    try {
      const formData = new FormData();

      // Basic Info
      formData.append("name", formDataValues.name);
      formData.append("category", formDataValues.category);
      formData.append("description", description);
      formData.append("status", formDataValues.status);

      // Rejection Reason (only when rejected)
      if (
        formDataValues.status === "rejected" &&
        formDataValues.rejectionReason?.trim()
      ) {
        formData.append(
          "rejectionReason",
          formDataValues.rejectionReason.trim()
        );
      }

      // Pricing
      formData.append("priceCurrency", formDataValues.priceCurrency);
      formData.append("basePrice", formDataValues.basePrice.toString());
      if (formDataValues.discountedPrice) {
        formData.append(
          "discountedPrice",
          formDataValues.discountedPrice.toString()
        );
      }

      // Statistics
      if (formDataValues.rating) {
        formData.append("rating", String(formDataValues.rating));
      }
      if (formDataValues.soldCount) {
        formData.append("soldCount", formDataValues.soldCount.toString());
      }

      // Existing images & removed images (for edit mode)
      if (modalType === "edit") {
        formData.append("existingImages", JSON.stringify(existingImages));
        if (removedImages.length > 0) {
          formData.append("removedImages", JSON.stringify(removedImages));
        }
      }

      // Multiple New Images - Append all new files
      if (formDataValues.files && formDataValues.files.length > 0) {
        Array.from(formDataValues.files).forEach((file: any) => {
          formData.append("files", file);
        });
      }

      // API Call
      if (modalType === "add") {
        await addProduct(formData).unwrap();
        toast.success("Product added successfully");
        setIsAddOrEditProductModalOpen(false);
        reset({ status: "pending", rejectionReason: "" });
      } else {
        await updateProduct({ id: productId, data: formData }).unwrap();
        toast.success("Product updated successfully");
        setIsAddOrEditProductModalOpen(false);
        reset({ status: "pending", rejectionReason: "" });
      }
    } catch (error: any) {
      console.error("Error submitting product:", error);
      toast.error(error?.data?.message || "Something went wrong");
    }
  };

  const productCategories = categories?.map((category) => ({
    label: category.category,
    value: category.category,
  }));

  return (
    <Modal
      isModalOpen={isAddOrEditProductModalOpen}
      setIsModalOpen={setIsAddOrEditProductModalOpen}
      heading={`${modalType === "add" ? "Add" : "Update"} Product`}
      width="w-[90%] sm:w-[60%] lg:w-[50%]"
    >
      <div className="relative">
        {isSingleProductLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[2px] bg-white/30 z-50">
            <Loader size="lg" text="Please wait..." />
          </div>
        )}

        <form
          onSubmit={handleSubmit(handleSubmitProduct)}
          className="flex flex-col gap-6 font-Nunito mt-5"
        >
          <div className="flex flex-col gap-6">
            {/* Product Name */}
            <TextInput
              label="Product Name"
              placeholder="Enter product name"
              error={errors.name}
              {...register("name", { required: "Product name is required" })}
            />

            {/* Category & Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectDropdown
                label="Category"
                options={productCategories || []}
                error={errors.category}
                {...register("category", {
                  required: "Category is required",
                })}
              />

              <SelectDropdown
                label="Status"
                options={STATUS_OPTIONS}
                error={errors.status}
                {...register("status", {
                  required: "Status is required",
                })}
              />
            </div>

            {/* Rejection Reason (shown only when status is rejected) */}
            {selectedStatus === "rejected" && (
              <Textarea
                label="Rejection Reason (Optional)"
                placeholder="Enter reason for rejection..."
                error={errors.rejectionReason}
                {...register("rejectionReason")}
                isRequired={false}
              />
            )}

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </label>
              <div className="mt-1">
                <ReactQuill
                  value={description}
                  onChange={(val: string) => setDescription(val)}
                  className="bg-white dark:bg-gray-700"
                />
              </div>
            </div>

            {/* Price Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Currency"
                placeholder="Enter currency (e.g., ৳, $, €, £)"
                error={errors.priceCurrency}
                {...register("priceCurrency", {
                  required: "Currency is required",
                })}
              />

              <TextInput
                label="Base Price"
                type="number"
                placeholder="Enter base price"
                error={errors.basePrice}
                {...register("basePrice", {
                  required: "Base price is required",
                  min: { value: 0, message: "Price must be greater than 0" },
                })}
              />
            </div>

            {/* Discounted Price */}
            <TextInput
              label="Discounted Price"
              type="number"
              placeholder="Enter discounted price"
              error={errors.discountedPrice}
              {...register("discountedPrice", {
                min: {
                  value: 0,
                  message: "Discounted price must be greater than 0",
                },
              })}
            />

            {/* Rating & Sold Count */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Rating"
                type="number"
                step="0.1"
                placeholder="Enter rating (1 - 5)"
                error={errors.rating}
                {...register("rating", {
                  valueAsNumber: true,
                  required: "Rating is required",
                  min: {
                    value: 1,
                    message: "Rating must be at least 1",
                  },
                  max: {
                    value: 5,
                    message: "Rating must be at most 5",
                  },
                })}
              />

              <TextInput
                label="Sold Count (Optional)"
                type="number"
                placeholder="Enter number of items sold"
                error={errors.soldCount}
                {...register("soldCount", {
                  min: {
                    value: 0,
                    message: "Sold count must be greater than 0",
                  },
                })}
                isRequired={false}
              />
            </div>

            {/* Product Images Upload */}
            <FileUploadInput
              label="Product Images"
              placeholder="Upload product images"
              helpText="Ratio must be 1:1"
              accept="image/*"
              multiple
              maxFiles={5}
              maxSize={5}
              error={errors.files}
              {...register("files", {
                required:
                  modalType === "add"
                    ? "At least one product image is required"
                    : false,
                validate: {
                  fileType: (files) => {
                    if (files && files.length > 0) {
                      const invalidFiles = Array.from(files).filter(
                        (file: any) => !file.type.startsWith("image/")
                      );
                      if (invalidFiles.length > 0) {
                        return "Please upload only image files";
                      }
                    }
                    return true;
                  },
                  fileSize: (files) => {
                    if (files && files.length > 0) {
                      const oversizedFiles = Array.from(files).filter(
                        (file: any) => file.size > 5 * 1024 * 1024
                      );
                      if (oversizedFiles.length > 0) {
                        return "Some files exceed 5MB size limit";
                      }
                    }
                    return true;
                  },
                },
              })}
            />

            {/* Existing Images (Edit Mode Only) */}
            {modalType === "edit" && existingImages.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Existing Images
                </p>
                <div className="flex flex-wrap gap-3">
                  {existingImages.map((imgUrl, index) => (
                    <div
                      key={`${imgUrl}-${index}`}
                      className="relative w-20 h-20 rounded-lg overflow-hidden border border-neutral-200 group"
                    >
                      <img
                        src={imgUrl}
                        alt={`Product image ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingImage(imgUrl)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                        aria-label="Remove image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              label={"Cancel"}
              type="button"
              variant="secondary"
              className="py-1.75 w-full md:w-fit"
              onClick={() => {
                setIsAddOrEditProductModalOpen(false);
                setModalType("add");
              }}
            />
            <Button
              type="submit"
              label={modalType === "add" ? "Add Product" : "Update Product"}
              variant="primary"
              className="py-1.75 w-full md:w-fit"
              isLoading={isAdding || isUpdating}
              isDisabled={isAdding || isUpdating}
            />
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default AddOrEditProduct;