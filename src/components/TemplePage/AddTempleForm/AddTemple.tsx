/* eslint-disable @typescript-eslint/no-explicit-any */
// AddTemple.tsx
import { useForm, FormProvider } from "react-hook-form";
import { useState, useEffect } from "react";
import {
  useAddTempleMutation,
  useGetSingleTempleByIdQuery,
  useUpdateTempleMutation,
} from "../../../redux/Features/Temple/templeApi";
import Modal from "../../Reusable/Modal/Modal";
import Loader from "../../Reusable/Loader/Loader";
import Button from "../../Reusable/Button/Button";
import BasicInfoStep from "./Steps/BasicInfoStep";
import LocationStep from "./Steps/LocationStep";
import OtherInfoStep from "./Steps/OtherInfoStep";
import SocialMediaStep from "./Steps/SocialMediaStep";
import MediaEventsStep from "./Steps/MediaEventsStep";
import StepProgress from "./StepProgress";

const steps = [
  { id: 1, title: "Basic Info" },
  { id: 2, title: "Location" },
  { id: 3, title: "Other Info" },
  { id: 4, title: "Social Media" },
  { id: 5, title: "Media & Events" },
];

interface AddTempleProps {
  isAddOrUpdateTempleModalOpen: boolean;
  setIsAddOrUpdateTempleModalOpen: any;
  templeId?: string;
  modalType?: string;
}

const AddTemple = ({
  isAddOrUpdateTempleModalOpen,
  setIsAddOrUpdateTempleModalOpen,
  templeId,
  modalType = "add",
}: AddTempleProps) => {
  const { data } = useGetSingleTempleByIdQuery(templeId, {
    skip: modalType === "add" || !templeId,
  });
  const templeData = data?.data || {};

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const [addTemple, { isLoading: isAdding }] = useAddTempleMutation();
  const [updateTemple, { isLoading: isUpdating }] = useUpdateTempleMutation();

  const methods = useForm<any>({
    defaultValues: {
      basicInfo: { templeName: "", mainDeity: "", description: "" },
      location: {
        address: "",
        city: "",
        state: "",
        country: "",
        area: "",
        googleMapUrl: "",
      },
      otherInfo: {
        establishedYear: "",
        visitingHours: "",
        phoneNumber: "",
        email: "",
        website: "",
      },
      socialMedia: { facebook: "", youtube: "", instagram: "", linkedin: "" },
      media: { files: [], videoUrls: [] },
      events: [],
      category: "",
    },
    mode: "onChange",
    shouldUnregister: false, 
  });

  const { handleSubmit, trigger, reset } = methods;

  useEffect(() => {
    if (templeData && modalType === "edit") {
      reset({
        basicInfo: templeData.basicInfo,
        location: templeData.location,
        otherInfo: templeData.otherInfo
          ? {
              ...templeData.otherInfo,
              establishedYear:
                templeData.otherInfo.establishedYear !== undefined
                  ? String(templeData.otherInfo.establishedYear)
                  : "",
            }
          : {},
        socialMedia: templeData.socialMedia || {},
        events: templeData.event || [],
        media: {
          files: [],
          videoUrls: templeData.media?.videoUrls || templeData.videoUrls || [],
        },
        category: templeData.category,
      });
    }
  }, [templeData, modalType, reset]);

  const validateCurrentStep = async () => {
    let fieldsToValidate: string[] = [];

    switch (currentStep) {
      case 1:
        fieldsToValidate = [
          "basicInfo.templeName",
          "basicInfo.mainDeity",
          "basicInfo.description",
          "category",
        ];
        break;
      case 2:
        fieldsToValidate = [
          "location.address",
          "location.city",
          "location.state",
          "location.country",
        ];
        break;
      default:
        fieldsToValidate = [];
    }

    return await trigger(fieldsToValidate as any);
  };

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (isValid) {
      if (!completedSteps.includes(currentStep)) {
        setCompletedSteps([...completedSteps, currentStep]);
      }
      setCurrentStep((prev) => Math.min(prev + 1, steps.length));
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const onSubmit = async (data: any) => {
    if (currentStep !== 5) return;

    try {
      const formData = new FormData();

      // Matches the exact flat payload structure of the standalone AddTemple page
      const flattenedData: any = {
        templeName: data.basicInfo?.templeName || "",
        mainDeity: data.basicInfo?.mainDeity || "",
        description: data.basicInfo?.description || "",
        category: data.category || "",

        address: data.location?.address || "",
        city: data.location?.city || "",
        state: data.location?.state || "",
        country: data.location?.country || "",
        googleMapUrl: data.location?.googleMapUrl || "",

        facebook: data.socialMedia?.facebook || "",
        youtube: data.socialMedia?.youtube || "",
        instagram: data.socialMedia?.instagram || "",
        linkedin: data.socialMedia?.linkedin || "",

        establishedYear: data.otherInfo?.establishedYear || null,
        visitingHours: data.otherInfo?.visitingHours || "",
        phoneNumber: data.otherInfo?.phoneNumber || "",
        email: data.otherInfo?.email || "",
        website: data.otherInfo?.website || "",

        videoUrls: JSON.stringify(data.media?.videoUrls || []),
      };

      Object.keys(flattenedData).forEach((key) => {
        if (flattenedData[key] !== null && flattenedData[key] !== "") {
          formData.append(key, String(flattenedData[key]));
        }
      });

      // Append image files
      const files = data.media?.files;
      if (files && files.length > 0) {
        Array.from(files).forEach((file: any) => {
          formData.append("files", file);
        });
      }

      let response;
      if (modalType === "add") {
        response = await addTemple(formData).unwrap();
      } else {
        response = await updateTemple({
          id: templeId || templeData?._id,
          data: formData,
        }).unwrap();
      }

      if (response?.success) {
        setIsAddOrUpdateTempleModalOpen(false);
        reset();
        setCurrentStep(1);
        setCompletedSteps([]);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Never submit before reaching Step 5
    if (currentStep !== 5) {
      return;
    }

    await handleSubmit(onSubmit)();
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <BasicInfoStep />;
      case 2:
        return <LocationStep />;
      case 3:
        return <OtherInfoStep />;
      case 4:
        return <SocialMediaStep />;
      case 5:
        return <MediaEventsStep />;
      default:
        return null;
    }
  };

  return (
    <Modal
      isModalOpen={isAddOrUpdateTempleModalOpen}
      setIsModalOpen={setIsAddOrUpdateTempleModalOpen}
      heading={`${modalType === "add" ? "Add" : "Edit"} Temple`}
      width="w-[90%] sm:w-[60%] lg:w-[50%]"
    >
      <div className="relative">
        {(isAdding || isUpdating) && (
          <div className="absolute inset-0 flex items-center justify-center backdrop-blur-sm bg-white/30 z-50">
            <Loader
              size="lg"
              text={
                modalType === "add" ? "Adding temple..." : "Updating temple..."
              }
            />
          </div>
        )}

        <StepProgress
          steps={steps}
          currentStep={currentStep}
          completedSteps={completedSteps}
          onStepClick={(stepId) => {
            if (completedSteps.includes(stepId) || stepId < currentStep) {
              setCurrentStep(stepId);
            }
          }}
        />

        <FormProvider {...methods}>
          <form onSubmit={handleFormSubmit} noValidate className="mt-6">
            <div className="min-h-[400px] max-h-[500px] overflow-y-auto px-1">
              {renderStep()}
            </div>

            <div className="flex items-center justify-between mt-8 pt-4 border-t border-neutral-50">
              <Button
                label="Previous"
                type="button"
                variant="secondary"
                onClick={handlePrevious}
                isDisabled={currentStep === 1}
                className="flex items-center gap-2"
              />

              <div className="flex items-center gap-3">
                <Button
                  label="Cancel"
                  type="button"
                  variant="secondary"
                  onClick={() => setIsAddOrUpdateTempleModalOpen(false)}
                />

                {currentStep === 5 ? (
                  <Button
                    label={modalType === "add" ? "Add Temple" : "Update Temple"}
                    type="submit"
                    variant="primary"
                    isLoading={isAdding || isUpdating}
                    isDisabled={isAdding || isUpdating}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={isAdding || isUpdating}
                    className="relative flex justify-center py-3 px-4 text-sm font-medium rounded-lg transition-all duration-200 font-Inter focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed text-white bg-gradient-primary hover:opacity-90 focus:ring-primary-10 border border-transparent"
                  >
                    Next
                  </button>
                )}
              </div>
            </div>
          </form>
        </FormProvider>
      </div>
    </Modal>
  );
};

export default AddTemple;
