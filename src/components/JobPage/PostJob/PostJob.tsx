/* eslint-disable no-case-declarations */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/incompatible-library */
import { useForm } from "react-hook-form";
import SelectDropdown from "../../Reusable/SelectDropdown/SelectDropdown";
import TextInput from "../../Reusable/TextInput/TextInput";
import Textarea from "../../Reusable/TextArea/TextArea";
import { Country, State, City } from "country-state-city";
import { useEffect, useState } from "react";
import Button from "../../Reusable/Button/Button";
import { useNavigate, useParams } from "react-router-dom";
import {
  useGetSingleJobByIdQuery,
  usePostJobMutation,
  useUpdateJobMutation,
} from "../../../redux/Features/Job/jobApi";
import toast from "react-hot-toast";
import {
  experienceLevelOptions,
  jobTypeOptions,
  salaryTypeOptions,
  workModeOptions,
} from "../../../constants/jobFilters";
import Loader from "../../Reusable/Loader/Loader";
import FileUploadInput from "../../Reusable/FileUploadInput/FileUploadInput";
import { ArrowLeft, X } from "lucide-react";

const PostJob = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [companyLogo, setCompanyLogo] = useState<File | null>(null);
  const [country, setCountry] = useState<any>(null);
  const [state, setState] = useState<any>(null);
  const [city, setCity] = useState<any>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    setError,
    formState: { errors },
  } = useForm<any>({
    defaultValues: {
      paidType: "paid",
      jobType: "",
      mode: "",
      educationLevel: "",
      experienceLevel: "",
      termsAccepted: true,
      requiredSkills: [],
      responsibilities: [],
      qualifications: [],
    },
  });

  const { data, isLoading: isSingleJobDataLoading } =
    useGetSingleJobByIdQuery(jobId, { skip: !jobId });

  useEffect(() => {
    const singleJobData = data?.data || {};
    if (jobId && singleJobData) {
      setValue("jobTitle", singleJobData?.title || "");
      setValue("jobDescription", singleJobData?.description || "");
      setValue("jobType", singleJobData?.jobType || "");
      setValue("mode", singleJobData?.workMode || "");
      setValue("educationLevel", singleJobData?.educationLevel || "");
      setValue("experienceLevel", singleJobData?.experienceLevel || "");
      setValue("requiredSkills", singleJobData?.requiredSkills || []);
      setValue("responsibilities", singleJobData?.responsibilities || []);
      setValue("qualifications", singleJobData?.qualifications || []);
      setValue(
        "applicationDeadline",
        singleJobData?.applicationDeadline
          ? new Date(singleJobData.applicationDeadline)
              .toISOString()
              .split("T")[0]
          : ""
      );
      setValue("vacancies", singleJobData?.vacancy || "");
      setValue("currency", singleJobData?.salary?.currency || "");
      setValue("minimum", singleJobData?.salary?.minimum || "");
      setValue("maximum", singleJobData?.salary?.maximum || "");
      setValue("paidType", singleJobData?.salary?.type || "paid");

      // Company
      const company = singleJobData.company || {};
      setValue("companyName", company?.name || "");
      setValue("companyAddress", company?.location?.address || "");
      setValue("contactNumber", company?.phoneNumber || "");
      setValue("officialEmail", company?.email || "");
      setValue("website", company?.website || "");
      setValue("facebook", company?.socialMedia?.facebook || "");
      setValue("instagram", company?.socialMedia?.instagram || "");
      setValue("linkedin", company?.socialMedia?.linkedin || "");

      setCountry({ label: company?.location?.country || "" });
      setState({ label: company?.location?.state || "" });
      setCity({ label: company?.location?.city || "" });

      // Top-level job location
      setSelectedCountry(singleJobData?.location?.country || "");
      setSelectedState(singleJobData?.location?.state || "");
      setValue("country", singleJobData?.location?.country || "");
      setValue("state", singleJobData?.location?.state || "");
      setValue("city", singleJobData?.location?.city || "");
    }
  }, [jobId, setValue, data]);

  const paidType = watch("paidType");
  const responsibilities: string[] = watch("responsibilities") || [];
  const requiredSkills: string[] = watch("requiredSkills") || [];
  const qualifications: string[] = watch("qualifications") || [];

  const [input, setInput] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [qualificationInput, setQualificationInput] = useState("");

  // Country/State/City options
  const countryOptions = Country.getAllCountries().map((c: any) => ({
    label: c.name,
    value: c.isoCode,
  }));

  const stateOptions = State.getStatesOfCountry(selectedCountry).map((s) => ({
    label: s.name,
    value: s.isoCode,
  }));

  const cityOptions = City.getCitiesOfState(selectedCountry, selectedState).map(
    (c: any) => ({
      label: c.name,
      value: c.name,
    })
  );

  // Tag handlers
  const handleAddTag = (value: string) => {
    const trimmed = value.trim();
    if (trimmed && !responsibilities.includes(trimmed)) {
      setValue("responsibilities", [...responsibilities, trimmed]);
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setValue(
      "responsibilities",
      responsibilities.filter((tag: string) => tag !== tagToRemove)
    );
  };

  const handleAddSkill = (value: string) => {
    const trimmed = value.trim();
    if (trimmed && !requiredSkills.includes(trimmed)) {
      setValue("requiredSkills", [...requiredSkills, trimmed]);
    }
  };

  const handleRemoveSkill = (tagToRemove: string) => {
    setValue(
      "requiredSkills",
      requiredSkills.filter((tag: string) => tag !== tagToRemove)
    );
  };

  const handleAddQualification = (value: string) => {
    const trimmed = value.trim();
    if (trimmed && !qualifications.includes(trimmed)) {
      setValue("qualifications", [...qualifications, trimmed]);
    }
  };

  const handleRemoveQualification = (tagToRemove: string) => {
    setValue(
      "qualifications",
      qualifications.filter((tag: string) => tag !== tagToRemove)
    );
  };

  const [postJob, { isLoading }] = usePostJobMutation();
  const [updateJob, { isLoading: isUpdating }] = useUpdateJobMutation();

  const totalSteps = 2;
  const steps = [
    { number: 1, label: "Company Info" },
    { number: 2, label: "Job Details" },
  ];

  // Validate current step before proceeding
  const validateStep = async (step: number): Promise<boolean> => {
    switch (step) {
      case 1:
        return await trigger([
          "companyName",
          "companyAddress",
          "contactNumber",
          "officialEmail",
        ]);
      case 2:
        const isBasicValid = await trigger([
          "jobTitle",
          "paidType",
          "jobType",
          "mode",
          "currency",
          "minimum",
          "maximum",
          "experienceLevel",
          "jobDescription",
          "requiredSkills",
          "applicationDeadline",
          "vacancies",
        ]);

        const hasSkills = (watch("requiredSkills") || []).length > 0;
        const hasResponsibilities =
          (watch("responsibilities") || []).length > 0;
        const hasQualifications = (watch("qualifications") || []).length > 0;

        if (!hasSkills) {
          setError("requiredSkills", {
            message: "At least one skill is required",
          });
        }
        if (!hasResponsibilities) {
          setError("responsibilities", {
            message: "At least one responsibility is required",
          });
        }
        if (!hasQualifications) {
          setError("qualifications", {
            message: "At least one qualification is required",
          });
        }
        return (
          isBasicValid && hasSkills && hasResponsibilities && hasQualifications
        );
      default:
        return true;
    }
  };

 const handleNextStep = async (e?: React.MouseEvent) => {
  e?.preventDefault();
  e?.stopPropagation();

  const isValid = await validateStep(currentStep);
  if (!isValid) return;

  setCurrentStep((prev) => prev + 1);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const onSubmit = async (data: any) => {
    if (currentStep !== totalSteps) return;
    try {
      const formData = new FormData();

      // 1. Basic Job Details
      formData.append("title", data.jobTitle);
      formData.append("description", data.jobDescription);

      const jobTypeMap: any = {
        "Full-Time": "fullTime",
        "Part-Time": "partTime",
        Contract: "contractual",
        Internship: "internship",
      };
      formData.append("jobType", jobTypeMap[data.jobType] || data.jobType || "fullTime");

      formData.append("workMode", (data.mode || "").toLowerCase());
      formData.append("educationLevel", data.educationLevel || "");
      formData.append("experienceLevel", data.experienceLevel || "");
      formData.append("requiredSkills", JSON.stringify(data.requiredSkills || []));
      formData.append(
        "responsibilities",
        JSON.stringify(data.responsibilities || [])
      );
      formData.append(
        "qualifications",
        JSON.stringify(data.qualifications || [])
      );
      formData.append("applicationDeadline", data.applicationDeadline);
      formData.append("vacancy", data.vacancies);

      // 3. Salary
      const salary = {
        type: data.paidType || "paid",
        minimum: Number(data.minimum || 0),
        maximum: Number(data.maximum || 0),
        currency: data.currency || "BDT",
      };
      formData.append("salary", JSON.stringify(salary));

      // 4. Company
      const company = {
        name: data.companyName,
        phoneNumber: data.contactNumber,
        email: data.officialEmail,
        website: data.website || "",
        socialMedia: {
          facebook: data.facebook || "",
          instagram: data.instagram || "",
          linkedin: data.linkedin || "",
        },
        location: {
          address: data.companyAddress || "N/A",
          city: city?.label || data.companyCity || "N/A",
          state: state?.label || data.companyState || "N/A",
          country: country?.label || data.companyCountry || "N/A",
        },
      };
      formData.append("company", JSON.stringify(company));

      // 5. File
      if (companyLogo) {
        formData.append("file", companyLogo);
      }

      let response;
      if (jobId) {
        response = await updateJob({ id: jobId, data: formData }).unwrap();
      } else {
        response = await postJob(formData).unwrap();
      }

      if (response?.success) {
        toast.success(response?.message || "Job submitted successfully");
        navigate("/dashboard/job");
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Something went wrong");
      console.error(error);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4 mt-5">
            {/* Company Logo */}
            <FileUploadInput
            name="logo"
              label="Company Logo"
              placeholder="Upload company logo"
              accept="image/*"
              maxSize={5}
              helpText="Recommended size: 300x300px"
              error={errors.file}
              onChange={(e: any) => {
                if (e.target.files && e.target.files[0]) {
                  setCompanyLogo(e.target.files[0]);
                }
              }}
            />
            {companyLogo && (
              <div className="flex items-center gap-2 text-xs text-neutral-600">
                <span>{companyLogo.name}</span>
                <button
                  type="button"
                  onClick={() => setCompanyLogo(null)}
                  className="text-red-500"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Organization Name */}
            <TextInput
              label="Company Name"
              placeholder="Enter company name"
              error={errors.companyName}
              {...register("companyName", {
                required: "Company name is required",
              })}
            />

            {/* Address */}
            <TextInput
              label="Company Address"
              placeholder="Enter company address"
              error={errors.companyAddress}
              {...register("companyAddress", {
                required: "Company address is required",
              })}
            />

             {/* Country, State, City (Job Location) */}
            <div className="grid grid-cols-3 gap-4">
              <SelectDropdown
                label="Country"
                options={countryOptions}
                error={errors.country}
                value={selectedCountry}
                {...register("country")}
                onChange={(e: any) => {
                  const value = e.target.value;
                  setSelectedCountry(value);
                  setSelectedState("");
                  setValue("state", "");
                }}
              />
              <SelectDropdown
                label="State"
                options={stateOptions}
                error={errors.state}
                value={selectedState}
                {...register("state")}
                onChange={(e: any) => {
                  const value = e.target.value;
                  setSelectedState(value);
                }}
              />
              <SelectDropdown
                label="City"
                options={cityOptions}
                error={errors.city}
                {...register("city")}
              />
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Phone Number"
                type="tel"
                placeholder="Enter phone number"
                error={errors.contactNumber}
                {...register("contactNumber", {
                  required: "Phone number is required",
                })}
              />

              <TextInput
                label="Official Email"
                type="email"
                placeholder="Enter email address"
                error={errors.officialEmail}
                {...register("officialEmail", {
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address",
                  },
                })}
                isRequired={false}
              />
            </div>

            {/* Website */}
            <TextInput
              label="Website"
              type="url"
              placeholder="Enter website URL (e.g., https://example.com)"
              error={errors.website}
              {...register("website")}
              isRequired={false}
            />

            {/* Social Media Links */}
            <div className="mt-2">
              <h3 className="text-md font-semibold text-neutral-10 mb-3 font-Inter">
                Social Media Links
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TextInput
                  label="Facebook"
                  type="url"
                  placeholder="https://facebook.com/username"
                  error={errors.facebook}
                  {...register("facebook")}
                  isRequired={false}
                />
                <TextInput
                  label="Instagram"
                  type="url"
                  placeholder="https://instagram.com/username"
                  error={errors.instagram}
                  {...register("instagram")}
                  isRequired={false}
                />
                <TextInput
                  label="LinkedIn"
                  type="url"
                  placeholder="https://linkedin.com/company/username"
                  error={errors.linkedin}
                  {...register("linkedin")}
                  isRequired={false}
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4 mt-5">
            {/* Job Title and Experience Level */}
            <div className="grid grid-cols-2 gap-4">
              <TextInput
                label="Job Title"
                placeholder="Enter job title"
                error={errors.jobTitle}
                {...register("jobTitle", {
                  required: "Job Title is required",
                })}
              />
              <SelectDropdown
                label="Experience Level"
                options={experienceLevelOptions}
                error={errors.experienceLevel}
                {...register("experienceLevel", {
                  required: "Experience level is required",
                })}
              />
            </div>

            {/* Description */}
            <Textarea
              label="Job Description"
              placeholder="Write brief about what you are looking for"
              error={errors.jobDescription}
              {...register("jobDescription")}
            />

            {/* Job Type and Work Mode */}
            <div className="grid grid-cols-2 gap-4">
              <SelectDropdown
                label="Job Type"
                options={jobTypeOptions}
                error={errors.jobType}
                {...register("jobType", { required: "Job type is required" })}
              />
              <SelectDropdown
                label="Work Mode"
                options={workModeOptions}
                error={errors.mode}
                {...register("mode", { required: "Work mode is required" })}
              />
            </div>

            {/* Education Level */}
            <TextInput
              label="Education Level"
              placeholder="e.g., Bachelor's, Master's, Any"
              error={errors.educationLevel}
              {...register("educationLevel")}
              isRequired={false}
            />

            {/* Salary Type */}
            <div className="grid grid-cols-4 gap-4">
              <SelectDropdown
                label="Salary Type"
                options={salaryTypeOptions}
                error={errors.paidType}
                {...register("paidType")}
              />
              {paidType === "paid" && (
                <>
                  <TextInput
                    label="Currency"
                    placeholder="Currency e.g., USD, INR, BDT"
                    error={errors.currency}
                    {...register("currency", {
                      required: "Currency is required",
                    })}
                  />
                  <TextInput
                    label="Minimum"
                    placeholder="Minimum salary"
                    error={errors.minimum}
                    {...register("minimum", {
                      required: "Minimum Salary is required",
                    })}
                  />
                  <TextInput
                    label="Maximum"
                    placeholder="Maximum salary"
                    error={errors.maximum}
                    {...register("maximum", {
                      required: "Maximum Salary is required",
                    })}
                  />
                </>
              )}
            </div>

          

            {/* Responsibilities */}
            <div>
              <TextInput
                label="Responsibilities"
                name="responsibilities"
                placeholder="Press enter to add new"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag(input);
                    setInput("");
                  }
                }}
                error={errors.responsibilities?.message as any}
              />
              <div className="flex flex-col gap-2 mt-2">
                {responsibilities.map((tag: string, index: number) => (
                  <div
                    key={index}
                    className="flex items-center text-neutral-5 px-2 py-1 w-fit"
                  >
                    <span>
                      {index + 1}. {tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 text-red-500"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Required Skills */}
            <div>
              <TextInput
                label="Required Skills"
                name="requiredSkills"
                placeholder="Press enter to add new"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill(skillInput);
                    setSkillInput("");
                  }
                }}
                error={errors.requiredSkills?.message as any}
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {requiredSkills.map((tag: string, index: number) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-neutral-5 px-2 py-1 w-fit"
                  >
                    <span>
                      {index + 1}. {tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(tag)}
                      className="text-red-500"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Qualifications */}
            <div>
              <TextInput
                label="Qualifications"
                name="qualifications"
                placeholder="Press enter to add new"
                value={qualificationInput}
                onChange={(e) => setQualificationInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddQualification(qualificationInput);
                    setQualificationInput("");
                  }
                }}
                error={errors.qualifications?.message as any}
              />
              <div className="flex flex-col gap-2 mt-2">
                {qualifications.map((tag: string, index: number) => (
                  <div
                    key={index}
                    className="flex items-center text-neutral-5 px-2 py-1 w-fit"
                  >
                    <span>
                      {index + 1}. {tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveQualification(tag)}
                      className="ml-1 text-red-500"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Deadline & Vacancy */}
            <div className="grid grid-cols-2 gap-4">
              <TextInput
                type="date"
                label="Application Deadline"
                error={errors.applicationDeadline}
                {...register("applicationDeadline", {
                  required: "Application deadline is required",
                })}
              />
              <TextInput
                type="number"
                label="Vacancy"
                placeholder="Enter number of vacancies"
                error={errors.vacancies}
                {...register("vacancies", {
                  required: "Vacancy is required",
                  min: { value: 1, message: "Vacancy must be at least 1" },
                })}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-175 mx-auto h-auto bg-white border border-primary-10/40 p-6 rounded-xl">
       <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1 text-sm font-medium text-neutral-20 hover:text-primary-10"
              title="Go back"
            >
              <ArrowLeft size={18} />
              Back
            </button>
      {isSingleJobDataLoading && <Loader />}

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-5 mt-4 mb-6">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  currentStep >= step.number
                    ? "bg-primary-10 text-white"
                    : "bg-neutral-30 text-neutral-60"
                }`}
              >
                {step.number}
              </div>
              <span
                className={`text-[10px] mt-1 font-medium ${
                  currentStep >= step.number
                    ? "text-primary-10"
                    : "text-neutral-60"
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-15 h-0.5 mx-1 ${
                  currentStep > step.number
                    ? "bg-primary-10"
                    : "bg-neutral-55"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {renderStep()}

        {/* Navigation Buttons */}
        <div className="flex items-center gap-3 md:gap-4 justify-end mt-6">
          <Button
            type="button"
            label="Cancel"
            variant="secondary"
            onClick={() => navigate(-1)}
            className="w-[50%] sm:w-auto"
          />

          {currentStep > 1 && (
            <Button
              type="button"
              label="Previous"
              variant="secondary"
              onClick={handlePrevStep}
              className="w-[50%] sm:w-auto"
            />
          )}

          <div className="flex gap-3">
            {currentStep === totalSteps ? (
              <Button
                type="submit"
                label={isLoading || isUpdating ? "Submitting..." : "Submit"}
                className="px-8 w-full sm:w-auto"
                isDisabled={isLoading || isUpdating}
                isLoading={isLoading || isUpdating}
              />
            ) : (
             <Button
  type="button"
  label="Next"
  className="px-8 w-full sm:w-auto"
  onClick={handleNextStep}
/>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default PostJob;