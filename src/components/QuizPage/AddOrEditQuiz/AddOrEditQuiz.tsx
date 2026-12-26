/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import {
  useAddQuizMutation,
  useGetSingleQuizByIdQuery,
  useUpdateQuizMutation,
} from "../../../redux/Features/Quiz/quizApi";
import Modal from "../../Reusable/Modal/Modal";
import Loader from "../../Reusable/Loader/Loader";
import TextInput from "../../Reusable/TextInput/TextInput";
import SelectDropdown from "../../Reusable/SelectDropdown/SelectDropdown";
import Button from "../../Reusable/Button/Button";

type TAddOrEditQuizProps = {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  quizId?: string;
  modalType: "add" | "edit";
};

const typeOptions = [
  { label: "Free", value: "free" },
  { label: "Paid", value: "paid" },
];

const statusOptions = [
  { label: "Draft", value: "draft" },
  { label: "Active", value: "active" },
];

const PRIZE_FIELDS = [
  { name: "firstPrize", label: "1st Prize" },
  { name: "secondPrize", label: "2nd Prize" },
  { name: "thirdPrize", label: "3rd Prize" },
  { name: "fourthPrize", label: "4th Prize" },
  { name: "fifthPrize", label: "5th Prize" },
  { name: "sixthPrize", label: "6th Prize" },
  { name: "seventhPrize", label: "7th Prize" },
  { name: "eighthPrize", label: "8th Prize" },
  { name: "ninthPrize", label: "9th Prize" },
  { name: "tenthPrize", label: "10th Prize" },
];

const ORDINALS = [
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "7th",
  "8th",
  "9th",
  "10th",
];

const DEFAULT_VISIBLE_COUNT = 5;

const getDefaultPrizeValues = () => ({
  currency: "৳",
  firstPrize: 0,
  secondPrize: 0,
  thirdPrize: 0,
  fourthPrize: 0,
  fifthPrize: 0,
  sixthPrize: 0,
  seventhPrize: 0,
  eighthPrize: 0,
  ninthPrize: 0,
  tenthPrize: 0,
});

const AddOrEditQuiz: React.FC<TAddOrEditQuizProps> = ({
  isOpen,
  setIsOpen,
  quizId,
  modalType,
}) => {
  const isEdit = modalType === "edit";

  // Track which prize fields are currently visible (by field name)
  // 1st is always visible; default adds 2nd–5th.
  const [visiblePrizeFields, setVisiblePrizeFields] = useState<string[]>(
    PRIZE_FIELDS.slice(0, DEFAULT_VISIBLE_COUNT).map((f) => f.name)
  );

  const { data, isLoading: isSingleLoading } = useGetSingleQuizByIdQuery(
    quizId as string,
    { skip: !isEdit || !quizId || !isOpen }
  );

  const [addQuiz, { isLoading: isAdding }] = useAddQuizMutation();
  const [updateQuiz, { isLoading: isUpdating }] = useUpdateQuizMutation();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<any>({
    defaultValues: {
      name: "",
      participationDeadline: "",
      type: "paid",
      status: "draft",
      prize: getDefaultPrizeValues(),
    },
  });

  // Populate form in edit / add mode
  useEffect(() => {
    const quiz = data?.data;

    if (isEdit && quiz) {
      // Determine which fields to show:
      // Always show firstPrize; include any prize fields with value > 0,
      // and always show up to 5th by default (except if 2nd–5th is 0, still show).
      const visible: string[] = ["firstPrize"];
      PRIZE_FIELDS.slice(1).forEach((field, idx) => {
        const val = quiz.prize?.[field.name];
        const numeric = Number(val) || 0;
        // Show 2nd–5th by default, and any higher tier only if it has a value > 0
        if (idx < DEFAULT_VISIBLE_COUNT - 1 || numeric > 0) {
          visible.push(field.name);
        }
      });
      setVisiblePrizeFields(visible);

      reset({
        name: quiz.name || "",
         participationDeadline: quiz.participationDeadline
    ? new Date(quiz.participationDeadline).toISOString().split("T")[0]
    : "",
        type: quiz.type || "paid",
        status: quiz.status || "draft",
        prize: {
          ...getDefaultPrizeValues(),
          ...(quiz.prize || {}),
        },
      });
    } else if (!isEdit) {
      setVisiblePrizeFields(
        PRIZE_FIELDS.slice(0, DEFAULT_VISIBLE_COUNT).map((f) => f.name)
      );
      reset({
        name: "",
        participationDeadline: "",
        type: "paid",
        status: "draft",
        prize: getDefaultPrizeValues(),
      });
    }
  }, [data, isEdit, reset]);

  // Add the next hidden prize field
  const handleAddNextPrize = () => {
    const nextHidden = PRIZE_FIELDS.find(
      (f) => !visiblePrizeFields.includes(f.name)
    );
    if (nextHidden) {
      setVisiblePrizeFields((prev) => [...prev, nextHidden.name]);
    }
  };

  // Remove a prize field (except 1st prize)
  const handleRemovePrize = (fieldName: string) => {
    if (fieldName === "firstPrize") return;
    // Reset the removed field value to 0
    setValue(`prize.${fieldName}`, 0, {
      shouldValidate: true,
      shouldDirty: true,
    });
    setVisiblePrizeFields((prev) => prev.filter((name) => name !== fieldName));
  };

  const onSubmit = async (formData: any) => {
    const payload = {
      name: formData.name,
      participationDeadline: formData.participationDeadline,
      type: formData.type,
      status: formData.status,
      prize: {
        currency: formData.prize.currency,
        firstPrize: Number(formData.prize.firstPrize) || 0,
        secondPrize: Number(formData.prize.secondPrize) || 0,
        thirdPrize: Number(formData.prize.thirdPrize) || 0,
        fourthPrize: Number(formData.prize.fourthPrize) || 0,
        fifthPrize: Number(formData.prize.fifthPrize) || 0,
        sixthPrize: Number(formData.prize.sixthPrize) || 0,
        seventhPrize: Number(formData.prize.seventhPrize) || 0,
        eighthPrize: Number(formData.prize.eighthPrize) || 0,
        ninthPrize: Number(formData.prize.ninthPrize) || 0,
        tenthPrize: Number(formData.prize.tenthPrize) || 0,
      },
    };

    try {
      if (isEdit && quizId) {
        await updateQuiz({ id: quizId, data: payload }).unwrap();
        toast.success("Quiz updated successfully");
      } else {
        await addQuiz(payload).unwrap();
        toast.success("Quiz added successfully");
      }
      setIsOpen(false);
      reset();
    } catch (error: any) {
      toast.error(error?.data?.message || "Something went wrong");
      console.error(error);
    }
  };

  // Determine the next prize ordinal for the "Add" button
  const nextHiddenField = PRIZE_FIELDS.find(
    (f) => !visiblePrizeFields.includes(f.name)
  );
  const nextOrdinal = nextHiddenField
    ? ORDINALS[PRIZE_FIELDS.findIndex((f) => f.name === nextHiddenField.name)]
    : null;

  return (
    <Modal
      isModalOpen={isOpen}
      setIsModalOpen={setIsOpen}
      heading={`${isEdit ? "Edit" : "Add"} Quiz`}
      width="w-[90%] sm:w-[60%] lg:w-[50%]"
    >
      <div className="relative">
        {isSingleLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-sm z-50">
            <Loader size="lg" text="Please wait..." />
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-6 font-Nunito mt-4"
        >
          {/* Basic Info */}
          <div className="flex flex-col gap-5">
            <TextInput
              label="Quiz Name"
              placeholder="Enter quiz name"
              error={errors.name}
              {...register("name", { required: "Quiz name is required" })}
            />
            <TextInput
              label="Participation Deadline"
              type="date"
              error={errors.participationDeadline}
              {...register("participationDeadline", { required: "Participation deadline is required" })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectDropdown
                label="Type"
                options={typeOptions}
                error={errors.type}
                {...register("type", { required: "Type is required" })}
              />

              <SelectDropdown
                label="Status"
                options={statusOptions}
                error={errors.status}
                {...register("status", { required: "Status is required" })}
              />
            </div>

            {/* Prize Section */}
            <div className="border border-neutral-100 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                Prize Distribution
              </h3>

              <div className="mb-4">
                <TextInput
                  label="Currency"
                  placeholder="e.g., BDT, USD, ৳"
                  error={(errors?.prize as any)?.currency}
                  {...register("prize.currency", {
                    required: "Currency is required",
                  })}
                />
              </div>

              {/* Visible Prize Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PRIZE_FIELDS.filter((prize) =>
                  visiblePrizeFields.includes(prize.name)
                ).map((prize) => {
                  const canRemove = prize.name !== "firstPrize";

                  return (
                    <div key={prize.name} className="relative">
                      <TextInput
                        label={prize.label}
                        type="number"
                        placeholder="0"
                        error={(errors?.prize as any)?.[prize.name]}
                        isRequired={false}
                        {...register(`prize.${prize.name}`, {
                          min: {
                            value: 0,
                            message: "Prize must be 0 or greater",
                          },
                        })}
                      />

                      {canRemove && (
                        <button
                          type="button"
                          onClick={() => handleRemovePrize(prize.name)}
                          className="absolute top-0 right-0 p-1 text-red-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                          aria-label={`Remove ${prize.label}`}
                          title={`Remove ${prize.label}`}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Next Prize Button */}
              {nextHiddenField && (
                <button
                  type="button"
                  onClick={handleAddNextPrize}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary-10 hover:underline cursor-pointer"
                >
                  + Add {nextOrdinal} Prize
                </button>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button
              label="Cancel"
              type="button"
              variant="secondary"
              className="py-1.75 w-full md:w-fit"
              onClick={() => setIsOpen(false)}
            />
            <Button
              type="submit"
              label={isEdit ? "Update Quiz" : "Add Quiz"}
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

export default AddOrEditQuiz;