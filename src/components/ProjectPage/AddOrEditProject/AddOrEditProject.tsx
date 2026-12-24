
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import Button from "../../Reusable/Button/Button";
import Loader from "../../Reusable/Loader/Loader";
import Modal from "../../Reusable/Modal/Modal";
import TextInput from "../../Reusable/TextInput/TextInput";
import {
  useAddProjectMutation,
  useGetSingleProjectQuery,
  useUpdateProjectMutation,
} from "../../../redux/Features/Project/projectApi";
import { useEffect, useState } from "react";
import FileUploadInput from "../../Reusable/FileUploadInput/FileUploadInput";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

type TFormData = {
  title: string;
  description: string;
  currency: string;
  amountNeeded: number;
  location: string;
  startDate: string;
  file?: any;
};

type TAddOrEditProjectProps = {
  isAddOrEditProjectModalOpen: boolean;
  setIsAddOrEditProjectModalOpen: any;
  modalType: string;
  setModalType: (value: string) => void;
  projectId?: string;
};

const AddOrEditProject: React.FC<TAddOrEditProjectProps> = ({
  isAddOrEditProjectModalOpen,
  setIsAddOrEditProjectModalOpen,
  modalType,
  setModalType,
  projectId,
}) => {
  const { data, isLoading: isSingleProjectDataLoading } =
    useGetSingleProjectQuery(projectId, {
      skip: modalType !== "edit" || !projectId,
    });

  const [addProject, { isLoading: isAdding }] = useAddProjectMutation();
  const [updateProject, { isLoading: isUpdating }] =
    useUpdateProjectMutation();

  const [description, setDescription] = useState<string>("");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<TFormData>();

  useEffect(() => {
    const singleData = data?.data || {};

    if (modalType === "edit" && singleData) {
      setValue("title", singleData?.title || "");
      setValue("description", singleData?.description || "");
      setValue("currency", singleData?.currency || "");
      setValue("amountNeeded", singleData?.amountNeeded);
      setValue("location", singleData?.location || "");
      setValue(
        "startDate",
        singleData?.startDate
          ? new Date(singleData.startDate).toISOString().split("T")[0]
          : "",
      );

      setDescription(singleData?.description || "");
    } else {
      reset();
      setDescription("");
    }
  }, [modalType, data, reset, setValue]);

  const handleSubmitProject = async (formValues: TFormData) => {
    try {
      const formData = new FormData();

      formData.append("title", formValues.title);
      formData.append("description", description);
      formData.append("currency", formValues.currency);
      formData.append("amountNeeded", String(formValues.amountNeeded));
      formData.append("location", formValues.location);
      formData.append("startDate", formValues.startDate);

      if (formValues.file?.[0]) {
        formData.append("file", formValues.file[0]);
      }

      if (modalType === "add") {
        await addProject(formData).unwrap();
      } else {
        await updateProject({
          id: projectId,
          data: formData,
        }).unwrap();
      }

      setIsAddOrEditProjectModalOpen(false);
      reset();
      setDescription("");
      setModalType("add");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Modal
      isModalOpen={isAddOrEditProjectModalOpen}
      setIsModalOpen={setIsAddOrEditProjectModalOpen}
      heading={`${modalType === "add" ? "Add" : "Update"} Project`}
      width="w-[90%] sm:w-[60%] lg:w-[50%]"
    >
      <div className="relative">
        {isSingleProjectDataLoading && modalType === "edit" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[2px] bg-white/30 z-50">
            <Loader size="lg" text="Please wait..." />
          </div>
        )}

        <form
          onSubmit={handleSubmit(handleSubmitProject)}
          className="flex flex-col gap-6 font-Nunito mt-5"
        >
          {/* Title */}
          <TextInput
            label="Project Title"
            placeholder="Enter project title"
            error={errors.title}
            {...register("title", {
              required: "Title is required",
            })}
          />

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>

            <div className="mt-1">
              <ReactQuill
                value={description}
                onChange={(value: string) => {
                  setDescription(value);
                  setValue("description", value, {
                    shouldValidate: true,
                  });
                }}
                className="bg-white dark:bg-gray-700"
              />
            </div>
          </div>

          {/* Currency */}
          <TextInput
            label="Currency"
            placeholder="e.g. $, ৳"
            error={errors.currency}
            {...register("currency", {
              required: "Currency is required",
            })}
          />

          {/* Amount Needed */}
          <TextInput
            label="Amount Needed"
            type="number"
            placeholder="Enter target amount"
            error={errors.amountNeeded}
            {...register("amountNeeded", {
              required: "Amount is required",
              valueAsNumber: true,
            })}
          />

          {/* Location */}
          <TextInput
            label="Location"
            placeholder="Enter project location"
            error={errors.location}
            {...register("location", {
              required: "Location is required",
            })}
          />

          {/* Start Date */}
          <TextInput
            label="Start Date"
            type="date"
            error={errors.startDate}
            {...register("startDate", {
              required: "Start date is required",
            })}
          />

          {/* Image Upload */}
          <FileUploadInput
            label="Image"
            placeholder="Upload image"
            accept="image/*"
            maxSize={5}
            helpText="Image ratio must be 16:9"
            error={errors.file}
            {...register("file", {
              required: modalType === "add" ? "Image is required" : false,
            })}
          />

          {/* Buttons */}
          <div className="flex gap-3 justify-end">
            <Button
              label="Cancel"
              type="button"
              variant="secondary"
              onClick={() => {
                setIsAddOrEditProjectModalOpen(false);
                setModalType("add");
              }}
            />

            <Button
              type="submit"
              label={modalType === "add" ? "Add Project" : "Update Project"}
              isLoading={isAdding || isUpdating}
              isDisabled={isAdding || isUpdating}
            />
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default AddOrEditProject;
