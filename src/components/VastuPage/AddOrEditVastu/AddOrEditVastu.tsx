/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import Button from "../../Reusable/Button/Button";
import Loader from "../../Reusable/Loader/Loader";
import Modal from "../../Reusable/Modal/Modal";
import SelectDropdown from "../../Reusable/SelectDropdown/SelectDropdown";
import TextInput from "../../Reusable/TextInput/TextInput";
import { useEffect, useMemo } from "react";
import type { TCategories } from "../../Shared/Category/Category";
import {
  useAddVastuMutation,
  useGetSingleVastuByIdQuery,
  useUpdateVastuMutation,
} from "../../../redux/Features/Vastu/vastuApi";

type TFormData = {
  title: string;
  category: string;
  videoUrl: string;
  duration: string;
};

type TAddOrEditVastuProps = {
  isAddOrEditVastuModalOpen: boolean;
  setIsAddOrEditVastuModalOpen: any;
  modalType: string;
  setModalType: (value: string) => void;
  vastuId?: string;
  categories?: TCategories[];
};

const AddOrEditVastu: React.FC<TAddOrEditVastuProps> = ({
  isAddOrEditVastuModalOpen,
  setIsAddOrEditVastuModalOpen,
  modalType,
  setModalType,
  vastuId,
  categories,
}) => {
  const { data, isLoading: isSingleVastuDataLoading } =
    useGetSingleVastuByIdQuery(vastuId, {
      skip: modalType === "add" || !isAddOrEditVastuModalOpen || !vastuId,
    });

  const [addVastu, { isLoading: isAdding }] = useAddVastuMutation();
  const [updateVastu, { isLoading: isUpdating }] = useUpdateVastuMutation();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TFormData>({
    defaultValues: {
      title: "",
      category: "",
      videoUrl: "",
      duration: "",
    },
  });

  const watchedCategory = watch("category");

  const singleVastuData = data?.data;

  // Build options and ensure current category is present
  const vastuCategories = useMemo(() => {
    const opts =
      categories?.map((category) => ({
        label: category.category,
        value: category.category,
      })) || [];

    const current =
      singleVastuData?.category || watchedCategory;

    if (
      current &&
      !opts.some((opt) => opt.value === current)
    ) {
      opts.push({ label: current, value: current });
    }

    return opts;
  }, [categories, singleVastuData?.category, watchedCategory]);

  // Setting default values
  useEffect(() => {
    if (modalType === "add") {
      reset({
        title: "",
        category: "",
        videoUrl: "",
        duration: "",
      });
      return;
    }

    if (singleVastuData) {
      reset({
        title: singleVastuData?.title || "",
        category: singleVastuData?.category || "",
        videoUrl: singleVastuData?.videoUrl || "",
        duration: singleVastuData?.duration || "",
      });
    }
  }, [modalType, singleVastuData, reset]);

  // Re-apply category after options are ready
  useEffect(() => {
    if (modalType === "edit" && singleVastuData?.category) {
      setValue("category", singleVastuData.category, {
        shouldValidate: true,
      });
    }
  }, [singleVastuData, vastuCategories, modalType, setValue]);

  const handleSubmitVastu = async (formData: TFormData) => {
    try {
      const payload = {
        title: formData.title,
        category: formData.category,
        videoUrl: formData.videoUrl,
        duration: formData.duration,
      };

      if (modalType === "add") {
        await addVastu(payload).unwrap();
        setIsAddOrEditVastuModalOpen(false);
      } else {
        await updateVastu({ id: vastuId, data: payload }).unwrap();
        setIsAddOrEditVastuModalOpen(false);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Modal
      isModalOpen={isAddOrEditVastuModalOpen}
      setIsModalOpen={setIsAddOrEditVastuModalOpen}
      heading={`${modalType === "add" ? "Add" : "Update"} Vastu`}
    >
      <div className="relative">
        {isSingleVastuDataLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[2px] bg-white/30 z-50">
            <Loader size="lg" text="Please wait..." />
          </div>
        )}

        <form
          onSubmit={handleSubmit(handleSubmitVastu)}
          className="flex flex-col gap-6 font-Nunito mt-5"
        >
          <div className="flex flex-col gap-6">
            {/* Title */}
            <TextInput
              label="Title"
              placeholder="Enter title"
              error={errors.title}
              {...register("title", { required: "Title is required" })}
            />

            {/* Category */}
            <SelectDropdown
              label="Category"
              options={vastuCategories || []}
              error={errors.category}
              value={watchedCategory}
              {...register("category", {
                required: "Category is required",
              })}
            />

            {/* Video URL */}
            <TextInput
              label="Video URL"
              placeholder="Enter youtube video URL"
              error={errors.videoUrl}
              {...register("videoUrl", {
                required: "Video URL is required",
              })}
            />

            {/* Duration */}
            <TextInput
              label="Duration"
              placeholder="e.g. 10:30 mins"
              error={errors.duration}
              {...register("duration", {
                required: "Duration is required",
              })}
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              label={"Cancel"}
              type="button"
              variant="secondary"
              className="py-1.75 w-full md:w-fit"
              onClick={() => {
                setIsAddOrEditVastuModalOpen(false);
                setModalType("add");
              }}
            />
            <Button
              type="submit"
              label={modalType === "add" ? "Add Vastu" : "Update Vastu"}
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

export default AddOrEditVastu;