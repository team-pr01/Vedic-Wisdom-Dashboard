/* eslint-disable react-hooks/immutability */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import Button from "../../Reusable/Button/Button";
import Loader from "../../Reusable/Loader/Loader";
import Modal from "../../Reusable/Modal/Modal";
import SelectDropdown from "../../Reusable/SelectDropdown/SelectDropdown";
import TextInput from "../../Reusable/TextInput/TextInput";
import FileUploadInput from "../../Reusable/FileUploadInput/FileUploadInput";
import { useEffect, useState, useRef } from "react";
import {
  useAddNewsMutation,
  useGetSingleNewsByIdQuery,
  useTranslateNewsMutation,
  useUpdateNewsMutation,
} from "../../../redux/Features/News/newsApi";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import type { TCategories } from "../../Shared/Category/Category";
import { LANGUAGES } from "../../../constants/allLanguages";
import Textarea from "../../Reusable/TextArea/TextArea";

type TFormData = {
  title: string;
  overview: string;
  content: string;
  tags: string[];
  category: string;
  file?: any;
};

type TAddOrEditNewsProps = {
  isAddOrEditNewsModalOpen: boolean;
  setIsAddOrEditNewsModalOpen: any;
  modalType: string;
  setModalType: (value: string) => void;
  newsId?: string;
  categories?: TCategories[];
};

const AddOrEditNews: React.FC<TAddOrEditNewsProps> = ({
  isAddOrEditNewsModalOpen,
  setIsAddOrEditNewsModalOpen,
  modalType,
  setModalType,
  newsId,
  categories,
}) => {
  // Local state to hold translations so we can update them without mutating query data
  const [translationsData, setTranslationsData] = useState<any>({});
  const [newsMainData, setNewsMainData] = useState<any>({});

  // Active language for the form (default "en")
  const [activeLanguage, setActiveLanguage] = useState<string>("en");

  // Only fetch when modal is open and not in add mode
  const {
    data,
    isLoading: isSingleNewsDataLoading,
    isFetching,
  } = useGetSingleNewsByIdQuery(
    { id: newsId, languageCode: activeLanguage },
    { skip: modalType === "add" || !isAddOrEditNewsModalOpen || !newsId },
  );

  const [addNews, { isLoading: isAdding }] = useAddNewsMutation();
  const [updateNews, { isLoading: isUpdating }] = useUpdateNewsMutation();
  const [translateNews, { isLoading: isTranslating, isSuccess }] =
    useTranslateNewsMutation();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TFormData>();

  const [currentArticle, setCurrentArticle] = useState<{ content: string }>({
    content: "",
  });
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [selectedLanguages, setSelectedLanguages] = useState<any[]>([]);

  const initialLoadDone = useRef(false);

  // ------------------------ TAG HANDLERS ------------------------
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const trimmed = tagInput.trim();
      if (trimmed && !tags.includes(trimmed)) setTags([...tags, trimmed]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  // ------------------------ CATEGORY FILTER ------------------------
  const filteredCategory = categories?.filter(
    (category: any) => category.areaName === "News",
  );
  const [allCategories, setAllCategories] = useState<string[]>(
    filteredCategory?.map((category: any) => category.category) || [],
  );

  // ------------------------ SYNC FETCHED DATA INTO LOCAL STATE ------------------------
  useEffect(() => {
    if (!data?.data) return;

    const news = data.data;

    // Store main info if first load
    if (!initialLoadDone.current) {
      setNewsMainData(news);
      initialLoadDone.current = true;
    }

    // languages array tells us which translations exist
    const availableLanguages: string[] = news.languages || [];

    // Build/refresh translationsData from flat response for this language
    if (availableLanguages.includes(activeLanguage)) {
      const langPayload = {
        title: news.title || "",
        overview: news.overview || "",
        content: news.content || "",
        tags: news.tags || [],
        category: news.category || "",
      };

      setTranslationsData((prev: any) => ({
        ...prev,
        [activeLanguage]: langPayload,
      }));

      loadTranslationToForm(langPayload);
    } else {
      // Language not in `languages` -> no translation -> empty defaults
      loadTranslationToForm({
        title: "",
        overview: "",
        category: "",
        content: "",
        tags: [],
      });
    }

    // Ensure active category is present in category list
    const categoryVal = news.category;
    if (categoryVal && !allCategories.includes(categoryVal)) {
      setAllCategories((prev) => [...prev, categoryVal]);
    }
  }, [data, activeLanguage, isSuccess]);

  // ------------------------ LOAD TRANSLATION TO FORM ------------------------
  const loadTranslationToForm = (translation: any) => {
    if (!translation) return;
    setValue("title", translation.title || "");
    setValue("category", translation.category || "");
    setValue("overview", translation.overview || "");
    setCurrentArticle({ content: translation.content || "" });
    setTags(translation.tags || []);
  };

  // ------------------------ SUBMIT NEWS ------------------------
  const handleSubmitNews = async (formData: TFormData) => {
    try {
      const payloadFormData = new FormData();

      if (formData.file instanceof FileList && formData.file.length > 0) {
        payloadFormData.append("file", formData.file[0]);
      }

      // Merge updated translation into local translations data
      const updatedTranslations = {
        ...translationsData,
        [activeLanguage]: {
          title: formData.title,
          overview: formData.overview,
          content: currentArticle.content,
          tags: tags,
          category: formData.category,
        },
      };

      setTranslationsData(updatedTranslations);

      payloadFormData.append("category", formData.category);
      payloadFormData.append(
        "translations",
        JSON.stringify(updatedTranslations),
      );

      let response;
      if (modalType === "edit" && (newsMainData?._id || data?.data?._id)) {
        const id = newsMainData?._id || data?.data?._id;
        response = await updateNews({
          id,
          data: payloadFormData,
        }).unwrap();
        toast.success(response?.message || "News updated successfully");
      } else {
        response = await addNews(payloadFormData).unwrap();
        toast.success(response?.message || "News added successfully");
      }

      resetForm();
    } catch (error: any) {
      toast.error(error?.data?.message || "Something went wrong");
    }
  };

  const resetForm = () => {
    setIsAddOrEditNewsModalOpen(false);
    reset();
    setCurrentArticle({ content: "" });
    setTags([]);
    setTagInput("");
    setSelectedLanguages([]);
    setActiveLanguage("en");
    setTranslationsData({});
    setNewsMainData({});
    initialLoadDone.current = false;
  };

  // ------------------------ TRANSLATION BY AI ------------------------
  const handleTranslateLanguage = async () => {
    try {
      const missingLanguages = selectedLanguages.filter(
        (lang) => !translationsData?.[lang.code],
      );

      if (!missingLanguages.length)
        return toast.error("Select at least one new language.");

      const id = newsMainData?._id || data?.data?._id;
      const payload = {
        newsId: id,
        title: translationsData?.en?.title || data?.data?.title,
        overview: translationsData?.en?.overview || data?.data?.overview,
        content: translationsData?.en?.content || data?.data?.content,
        tags: translationsData?.en?.tags || data?.data?.tags,
        category: translationsData?.en?.category || data?.data?.category,
        batchLanguages: missingLanguages.map((lang) => ({
          code: lang.code,
          name: lang.name,
        })),
      };

      const res = await translateNews(payload).unwrap();

      if (res?.translations) {
        const merged = {
          ...translationsData,
          ...res.translations,
        };
        setTranslationsData(merged);

        const generatedLang = missingLanguages[0].code;
        setActiveLanguage(generatedLang);
        loadTranslationToForm(res.translations[generatedLang]);
        toast.success("News translated successfully");
      }
    } catch (error) {
      console.error("Translation failed:", error);
      toast.error("Failed to translate batch");
    }
  };

  // ------------------------ LANGUAGE HANDLERS ------------------------
  // const toggleLanguage = (language: any, checked: boolean) => {
  //   if (checked) setSelectedLanguages((prev) => [...prev, language]);
  //   else
  //     setSelectedLanguages((prev) =>
  //       prev.filter((lang) => lang.code !== language.code),
  //     );
  // };

  // When user clicks a language card, set it active and load its data
  const handleLanguageClick = (language: any) => {
  const alreadySelected = selectedLanguages.some(
    (lang) => lang.code === language.code
  );

  // Toggle checkbox state
  if (alreadySelected) {
    setSelectedLanguages((prev) =>
      prev.filter((lang) => lang.code !== language.code)
    );
  } else {
    setSelectedLanguages((prev) => [...prev, language]);
  }

  // Make it the active language
  setActiveLanguage(language.code);

  // Load cached translation or empty defaults
  const cached = translationsData?.[language.code];
  if (cached) {
    loadTranslationToForm(cached);
    return;
  }

  const availableLanguages: string[] =
    newsMainData?.languages || data?.data?.languages || [];

  if (availableLanguages.includes(language.code)) {
    if (language.code === "en") {
      loadTranslationToForm({
        title: data?.data?.title || "",
        overview: data?.data?.overview || "",
        category: data?.data?.category || "",
        content: data?.data?.content || "",
        tags: data?.data?.tags || [],
      });
    }
  } else {
    loadTranslationToForm({
      title: "",
      overview: "",
      category: "",
      content: "",
      tags: [],
    });
  }
};

  const newsCategories = categories?.map((category) => ({
    label: category.category,
    value: category.category,
  }));

  return (
    <Modal
      isModalOpen={isAddOrEditNewsModalOpen}
      setIsModalOpen={setIsAddOrEditNewsModalOpen}
      heading={`${modalType === "add" ? "Add" : "Update"} News`}
      width="w-[90%] sm:w-[60%] lg:w-[50%]"
    >
      <div className="relative">
        {isSingleNewsDataLoading ||
          (isFetching && (
            <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[2px] bg-white/30 z-50">
              <Loader size="lg" text="Please wait..." />
            </div>
          ))}

        {/* Language Selector Row */}
        <div className="flex items-center w-full overflow-x-auto gap-4 mt-3 pb-2">
          {LANGUAGES.map((language) => {
            const isChecked = selectedLanguages.some(
              (lang) => lang.code === language.code,
            );
            const isActive = activeLanguage === language.code;

            return (
              <div key={language.code} className="flex items-center gap-2">
  <input
    type="checkbox"
    checked={isChecked}
    onChange={() => handleLanguageClick(language)}
    className="form-checkbox h-4 w-4 text-purple-500 rounded border-gray-300 focus:ring-purple-500 cursor-pointer"
  />

  <button
    type="button"
    onClick={() => handleLanguageClick(language)}
    className={`flex items-center justify-center px-2 py-1 rounded shadow-sm text-xs font-medium whitespace-nowrap border transition
      ${
        isChecked
          ? "bg-primary-10 border-primary-10 text-white"
          : isActive
            ? "bg-white border-primary-10 text-primary-10 ring-2 ring-primary-10/40"
            : "bg-white border-primary-10 text-primary-10 hover:bg-primary-10/10"
      }`}
  >
    {language.name}
  </button>
</div>
            );
          })}
        </div>

        {/* Generate by AI button */}
        <button
          type="button"
          onClick={handleTranslateLanguage}
          className="ml-auto flex items-center px-3 py-1.5 rounded bg-purple-500 text-white text-xs font-medium shadow-sm hover:bg-purple-600 transition"
        >
          {isTranslating ? "Translating..." : "Generate by AI"}
        </button>

        <form
          onSubmit={handleSubmit(handleSubmitNews)}
          className="flex flex-col gap-5 font-Nunito mt-5"
        >
          <div className="flex flex-col gap-5">
            <TextInput
              label="Title"
              placeholder="Enter Title"
              {...register("title", {
                required: "Title is required",
              })}
              error={errors.title}
            />

            <SelectDropdown
              label="Category"
              options={newsCategories || []}
              error={errors.category}
              {...register("category", {
                required: "Category is required",
              })}
            />

            <Textarea
              label="Overview"
              placeholder="Enter short overview about the news"
              error={errors.overview}
              {...register("overview", {
                required: "Overview is required",
              })}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Content
              </label>
              <div className="mt-1">
                <ReactQuill
                  value={currentArticle.content}
                  onChange={(content: string) =>
                    setCurrentArticle({ ...currentArticle, content })
                  }
                  className="bg-white dark:bg-gray-700"
                />
              </div>
            </div>

            <div>
              <TextInput
                label="Tags"
                name="tags"
                placeholder="Enter tag. Press enter to add another tag"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleKeyDown}
                error={
                  Array.isArray(errors.tags) ? errors.tags[0] : errors.tags
                }
                isRequired={false}
              />
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.map((tag, index) => (
                  <div
                    key={index}
                    className="flex items-center border border-neutral-50 text-neutral-5 px-2 py-1 rounded-full text-xs"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1 text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <FileUploadInput
              label="Cover Image"
              placeholder="Upload book cover image"
              helpText="Ratio must be 3:2"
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
                setIsAddOrEditNewsModalOpen(false);
                setModalType("add");
              }}
            />
            <Button
              type="submit"
              label={modalType === "add" ? "Add Notice" : "Update Notice"}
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

export default AddOrEditNews;
