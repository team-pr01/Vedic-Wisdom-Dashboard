/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle2,
  GripVertical,
} from "lucide-react";
import TextInput from "../../components/Reusable/TextInput/TextInput";
import Button from "../../components/Reusable/Button/Button";
import Loader from "../../components/Reusable/Loader/Loader";
import {
  useAddLevelMutation,
  useGetLevelsByQuizIdQuery,
  useGetQuizQuestionsByLevelNoQuery,
  useUpdateLevelMutation,
} from "../../redux/Features/Quiz/quizApi";

type TQuestion = {
  question: string;
  options: string[];
  correctAnswer: number;
};

type TLevelForm = {
  no: number;
  name: string;
  passingScore: number;
  duration: number;
  questions: TQuestion[];
};

const OPTION_LABELS = ["A", "B", "C", "D"];

const emptyQuestion = (): TQuestion => ({
  question: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
});

const AddOrEditLevel = () => {
    const pathname = useLocation().pathname;
  const navigate = useNavigate();
  const { quizId } = useParams();
  const [searchParams] = useSearchParams();
  const levelNoParam = searchParams.get("levelNo");

  const isEdit = Boolean(pathname?.includes("update"));

  const [addLevel, { isLoading: isAdding }] = useAddLevelMutation();
  const [updateLevel, { isLoading: isUpdating }] = useUpdateLevelMutation();

  // Quiz metadata + existing levels (for add mode → suggest next level number)
  const { data: quizLevelsData, isLoading: isQuizLoading } =
    useGetLevelsByQuizIdQuery(quizId as string, { skip: !isEdit || !quizId });

  // Existing level details (edit mode)
  const { data: levelDetailsData, isLoading: isLevelLoading } =
    useGetQuizQuestionsByLevelNoQuery(
      { quizId: quizId as string, levelNo: Number(levelNoParam) },
      { skip: !isEdit || !levelNoParam },
    );

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TLevelForm>({
    defaultValues: {
      no: 1,
      name: "",
      passingScore: 0,
      duration: 30,
      questions: [emptyQuestion()],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
  });

  // Populate in edit mode
  useEffect(() => {
    const level = levelDetailsData?.data;
    if (!isEdit || !level) return;

    reset({
      no: level.levelNo ?? 1,
      name: level.levelName ?? "",
      passingScore: level.passingScore ?? 0,
      duration: level.duration ?? 30,
      questions:
        level.questions?.length > 0
          ? level.questions.map((q: any) => ({
              question: q.question || "",
              options: q.options?.length
                ? [...q.options, "", "", "", ""].slice(0, 4)
                : ["", "", "", ""],
              correctAnswer: q.correctAnswer ?? 0,
            }))
          : [emptyQuestion()],
    });
  }, [isEdit, levelDetailsData, reset]);

  // In add mode, suggest next level number based on existing levels
  useEffect(() => {
    if (isEdit) return;
    const levels = quizLevelsData?.data?.levels || [];
    if (levels.length > 0) {
      const maxNo = Math.max(...levels.map((l: any) => l.no || 0));
      setValue("no", maxNo + 1);
      setValue("name", `Level ${String(maxNo + 1).padStart(2, "0")}`);
    } else {
      setValue("no", 1);
      setValue("name", "Level 01");
    }
  }, [quizLevelsData, isEdit, setValue]);

  const onSubmit = async (formData: TLevelForm) => {
    // Validate every question
    for (let i = 0; i < formData.questions.length; i++) {
      const q = formData.questions[i];
      if (!q.question.trim()) {
        return toast.error(`Question #${i + 1} is empty`);
      }
      if (q.options.some((opt) => !opt.trim())) {
        return toast.error(`All 4 options are required for Question #${i + 1}`);
      }
      if (
        q.correctAnswer === undefined ||
        q.correctAnswer === null ||
        q.correctAnswer < 0 ||
        q.correctAnswer > 3
      ) {
        return toast.error(`Select a correct answer for Question #${i + 1}`);
      }
    }

    const payload = {
      no: Number(formData.no),
      name: formData.name.trim(),
      passingScore: Number(formData.passingScore),
      duration: Number(formData.duration),
      questions: formData.questions.map((q) => ({
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()),
        correctAnswer: Number(q.correctAnswer),
      })),
    };

    try {
      if (isEdit && quizId && levelNoParam) {
        await updateLevel({
          quizId,
          levelNo: Number(levelNoParam),
          data: payload,
        }).unwrap();
        toast.success("Level updated successfully");
      } else {
        await addLevel({
          quizId: quizId, // for add mode, quizId may come from query or body
          data: payload,
        }).unwrap();
        toast.success("Level added successfully");
      }
      navigate("/dashboard/quiz");
    } catch (error: any) {
      toast.error(error?.data?.message || "Something went wrong");
      console.error(error);
    }
  };

  const isLoading = isQuizLoading || isLevelLoading || isAdding || isUpdating;

  return (
    <div className="font-Inter max-w-5xl mx-auto space-y-6">
      {/* Back */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-10 transition-colors cursor-pointer"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div>
        <h1 className="text-2xl font-bold text-neutral-900">
          {isEdit ? "Update Level" : "Add New Level"}
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Configure level details, passing score, duration, and questions.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white border border-neutral-100 rounded-2xl p-6 space-y-6"
      >
        {isLoading && (
          <div className="flex justify-center py-6">
            <Loader size="md" text="Please wait..." />
          </div>
        )}

        {/* Level Meta */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Level No"
            type="number"
            placeholder="e.g., 2"
            error={errors.no}
            {...register("no", {
              required: "Level number is required",
              min: { value: 1, message: "Level number must be at least 1" },
              valueAsNumber: true,
            })}
          />

          <TextInput
            label="Level Name"
            placeholder="e.g., Level 02"
            error={errors.name}
            {...register("name", { required: "Level name is required" })}
          />

          <TextInput
            label="Passing Score"
            type="number"
            placeholder="e.g., 2"
            error={errors.passingScore}
            {...register("passingScore", {
              required: "Passing score is required",
              min: { value: 0, message: "Passing score must be 0 or greater" },
              valueAsNumber: true,
            })}
          />

          <TextInput
            label="Duration (minutes)"
            type="number"
            placeholder="e.g., 30"
            error={errors.duration}
            {...register("duration", {
              required: "Duration is required",
              min: { value: 1, message: "Duration must be at least 1 min" },
              valueAsNumber: true,
            })}
          />
        </div>

        {/* Questions */}
        <div className="border-t border-neutral-100 pt-6 space-y-4">
            <h2 className="text-base font-semibold text-neutral-900">
              Questions ({fields.length})
            </h2>

          {fields.length === 0 && (
            <p className="text-sm text-neutral-400 text-center py-6">
              No questions added yet. Click "Add Question" to start.
            </p>
          )}

          <div className="space-y-4">
            {fields.map((field, qIndex) => {
              const currentCorrect = watch(`questions.${qIndex}.correctAnswer`);

              return (
                <div
                  key={field.id}
                  className="rounded-xl border border-neutral-100 p-4 bg-neutral-50/20 space-y-3"
                >
                  {/* Question header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
                      <GripVertical size={16} className="text-neutral-400" />
                      Question {qIndex + 1}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(qIndex)}
                      disabled={fields.length === 1}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      title="Remove question"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {/* Question text */}
                  <TextInput
                    placeholder="Enter question text"
                    error={errors.questions?.[qIndex]?.question}
                    {...register(`questions.${qIndex}.question`, {
                      required: "Question text is required",
                    })}
                  />

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {OPTION_LABELS.map((label, optIndex) => (
                      <div key={label}>
                        <TextInput
                          label={`Option ${label}`}
                          placeholder={`Enter option ${label}`}
                          error={
                            (errors.questions?.[qIndex]?.options as any)?.[
                              optIndex
                            ]
                          }
                          {...register(
                            `questions.${qIndex}.options.${optIndex}`,
                            {
                              required: `Option ${label} is required`,
                            },
                          )}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Correct Answer Selector */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-500 mb-1">
                      Correct Answer
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {OPTION_LABELS.map((label, optIndex) => {
                        const isSelected = Number(currentCorrect) === optIndex;
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() =>
                              setValue(
                                `questions.${qIndex}.correctAnswer`,
                                optIndex,
                                { shouldValidate: true, shouldDirty: true },
                              )
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                              isSelected
                                ? "bg-green-50 border-green-300 text-green-700"
                                : "bg-white border-neutral-200 text-neutral-500 hover:border-neutral-300"
                            }`}
                          >
                            {isSelected && <CheckCircle2 size={13} />}
                            Option {label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Hidden registered field for validation */}
                    <Controller
                      control={control}
                      name={`questions.${qIndex}.correctAnswer`}
                      render={({ field }) => <input type="hidden" {...field} />}
                    />
                  </div>
                </div>
              );
            })}
          </div>

           <div className="flex justify-end">
    <button
      type="button"
      onClick={() => append(emptyQuestion())}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-10 hover:underline cursor-pointer"
    >
      <Plus size={16} />
      Add Question
    </button>
  </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end pt-4 border-t border-neutral-100">
          <Button
            label="Cancel"
            type="button"
            variant="secondary"
            onClick={() => navigate(-1)}
            className="py-1.75 w-full md:w-fit"
          />
          <Button
            type="submit"
            label={isEdit ? "Update Level" : "Add Level"}
            variant="primary"
            isLoading={isAdding || isUpdating}
            isDisabled={isAdding || isUpdating}
            className="py-1.75 w-full md:w-fit"
          />
        </div>
      </form>
    </div>
  );
};

export default AddOrEditLevel;
