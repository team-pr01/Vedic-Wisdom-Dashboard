/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import Button from "../../Reusable/Button/Button";
import Loader from "../../Reusable/Loader/Loader";
import Modal from "../../Reusable/Modal/Modal";
import SelectDropdown from "../../Reusable/SelectDropdown/SelectDropdown";
import TextInput from "../../Reusable/TextInput/TextInput";
import FileUploadInput from "../../Reusable/FileUploadInput/FileUploadInput";
import { useEffect, useMemo } from "react";
import {
  useAddCourseMutation,
  useGetSingleCourseByIdQuery,
  useUpdateCourseMutation,
} from "../../../redux/Features/Course/courseApi";
import type { TCategories } from "../../Shared/Category/Category";

type TFormData = {
  title: string;
  category: string;
  duration: string;
  courseUrl: string;
  file?: any;
};

type TAddOrEditCourseProps = {
  isAddOrEditCourseModalOpen: boolean;
  setIsAddOrEditCourseModalOpen: any;
  modalType: string;
  setModalType: (value: string) => void;
  courseId?: string;
  categories?: TCategories[];
};

const formatCategory = (value?: string) =>
  value
    ? value
        .trim()
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : "";

const AddOrEditCourse: React.FC<TAddOrEditCourseProps> = ({
  isAddOrEditCourseModalOpen,
  setIsAddOrEditCourseModalOpen,
  modalType,
  setModalType,
  courseId,
  categories,
}) => {
  const { data, isLoading: isSingleCourseDataLoading } =
    useGetSingleCourseByIdQuery(courseId, {
      skip: modalType === "add" || !isAddOrEditCourseModalOpen || !courseId,
    });

  const [addCourse, { isLoading: isAdding }] = useAddCourseMutation();
  const [updateCourse, { isLoading: isUpdating }] = useUpdateCourseMutation();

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
      duration: "",
      courseUrl: "",
    },
  });

  const watchedCategory = watch("category");
  const singleCourseData = data?.data;

  const courseCategories = useMemo(() => {
    const opts =
      categories?.map((category) => ({
        label: formatCategory(category.category),
        value: formatCategory(category.category),
      })) || [];

    const current =
      formatCategory(singleCourseData?.category) ||
      formatCategory(watchedCategory);

    if (current && !opts.some((opt) => opt.value === current)) {
      opts.push({ label: current, value: current });
    }

    return opts;
  }, [categories, singleCourseData?.category, watchedCategory]);

  useEffect(() => {
    if (modalType === "add") {
      reset({
        title: "",
        category: "",
        duration: "",
        courseUrl: "",
      });
      return;
    }

    if (singleCourseData) {
      reset({
        title: singleCourseData?.title || "",
        category: formatCategory(singleCourseData?.category),
        duration: singleCourseData?.duration || "",
        courseUrl: singleCourseData?.courseUrl || "",
      });
    }
  }, [modalType, singleCourseData, reset]);

  useEffect(() => {
    if (modalType === "edit" && singleCourseData?.category) {
      setValue("category", formatCategory(singleCourseData.category), {
        shouldValidate: true,
      });
    }
  }, [singleCourseData, courseCategories, modalType, setValue]);

  const handleSubmitCourse = async (formData: TFormData) => {
    try {
      const payload = new FormData();

      payload.append("title", formData.title);
      payload.append("category", formData.category);
      payload.append("duration", formData.duration);
      payload.append("courseUrl", formData.courseUrl);

      if (formData.file?.[0]) {
        payload.append("file", formData.file[0]);
      }

      if (modalType === "add") {
        await addCourse(payload).unwrap();
        setIsAddOrEditCourseModalOpen(false);
      } else {
        await updateCourse({ id: courseId, data: payload }).unwrap();
        setIsAddOrEditCourseModalOpen(false);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Modal
      isModalOpen={isAddOrEditCourseModalOpen}
      setIsModalOpen={setIsAddOrEditCourseModalOpen}
      heading={`${modalType === "add" ? "Add" : "Update"} Course`}
    >
      <div className="relative">
        {isSingleCourseDataLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[2px] bg-white/30 z-50">
            <Loader size="lg" text="Please wait..." />
          </div>
        )}

        <form
          onSubmit={handleSubmit(handleSubmitCourse)}
          className="flex flex-col gap-6 font-Nunito mt-5"
        >
          <div className="flex flex-col gap-6">
            {/* Category */}
            <SelectDropdown
              label="Category"
              options={courseCategories || []}
              error={errors.category}
              value={formatCategory(watchedCategory)}
              {...register("category", {
                required: "Category is required",
              })}
            />

            {/* Title */}
            <TextInput
              label="Course Name"
              placeholder="Enter course name"
              error={errors.title}
              {...register("title", { required: "Course name is required" })}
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

            {/* Course URL */}
            <TextInput
              label="Course URL"
              placeholder="Enter course URL"
              error={errors.courseUrl}
              {...register("courseUrl", {
                required: "Course URL is required",
              })}
            />

            {/* Cover Image Upload */}
            <FileUploadInput
              label="Cover Image"
              placeholder="Upload book cover image"
              helpText="Recommended size: 300x300px"
              accept="image/*"
              maxSize={5}
              error={errors.file}
              {...register("file", {
                required:
                  modalType === "add" ? "Cover image is required" : false,
                validate: {
                  fileType: (files) => {
                    if (files?.[0] && !files[0].type.startsWith("image/")) {
                      return "Please upload an image file";
                    }
                    return true;
                  },
                  fileSize: (files) => {
                    if (files?.[0] && files[0].size > 5 * 1024 * 1024) {
                      return "File size must be less than 5MB";
                    }
                    return true;
                  },
                },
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
                setIsAddOrEditCourseModalOpen(false);
                setModalType("add");
              }}
            />
            <Button
              type="submit"
              label={modalType === "add" ? "Add Course" : "Update Course"}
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

export default AddOrEditCourse;