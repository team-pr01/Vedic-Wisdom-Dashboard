/* eslint-disable @typescript-eslint/no-explicit-any */

// salary type
export type TSalary =
    {
        minimum: number;
        maximum: number;
        currency: string;
    }

type TCompany = {
    name: string;
    logo?: string;

    location: {
        city: string;
        state: string;
        country: string;
        address: string;
    };

    description?: string;

    phoneNumber: string;
    email?: string;
    website?: string;

    socialMedia?: {
        facebook?: string;
        instagram?: string;
        linkedin?: string;
    };
};

// base job fields
export type TJob = {
    _id : string;
    title: string;
    description: string;

    jobType: "fullTime" | "partTime" | "internship" | "contractual" | "freelance";

    workMode: "hybrid" | "remote" | "onsite";

    educationLevel: string;
    experienceLevel: string;

    salary: TSalary;

    responsibilities: string[];
    requiredSkills: string[];
    qualifications: string[];

    applicationDeadline: string;
    vacancy: number;

    company: TCompany;

    applicationCount?: number;
    applications?: any;

    status: "pending" | "rejected" | "active" | "closed";
    postedBy: any;

    createdAt?: string;
    updatedAt?: string;
};