import type { JobPostingFormValues } from "../schemas/jobPosting";

export const JOB_POSTING_DEFAULT_VALUES: Partial<JobPostingFormValues> = {
    title: "",
    role: "",
    company: "",
    location: "",
    employmentType: "",
    seniority: "",
    description: "",
    businessProblem: "",
    deadline: "",
    isRemoteFriendly: false,
    skills: [],
    tasks: [],
};
