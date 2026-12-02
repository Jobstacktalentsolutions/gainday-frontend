import { z } from "zod";
import { InterfaceType } from "@/features/simulation-tasks/types";

// Free text, not an enum — a built-in preset (Finance, Sales) or an employer-typed custom role
// label ("Add Yours" in JobDetailsStep). The AI generation pipeline resolves any role text to a
// role module: a purpose-built one if registered, otherwise a generic fallback (see backend's
// RoleRegistry.resolve), so this is never validated against a fixed list.
export type JobRole = string;

// Mirrors the backend limits (job-description.constants.ts and create-job.dto.ts). Shared with the
// form hints so the limit shown to the employer is the limit enforced.
export const JOB_DESCRIPTION_MIN = 40;
export const JOB_DESCRIPTION_MAX = 5000;
export const BUSINESS_PROBLEM_MAX = 500;

export function isDeadlineAfterToday(
    dateString: string | undefined | null,
): boolean {
    if (!dateString || dateString.trim() === "") return true;
    const datePart = dateString.split("T")[0];
    const parts = datePart.split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return false;
    const [year, month, day] = parts;
    const selectedDate = new Date(year, month - 1, day);
    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate.getTime() > today.getTime();
}

export function getTomorrowDateString(): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const dd = String(tomorrow.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

// Mirrors the backend's IsMeaningfulText rule (common/validation/meaningful-text.decorator.ts): the
// value is trimmed, and it must be empty or contain a letter or digit, so "." or "..." is rejected.
const MEANINGFUL_TEXT_PATTERN = /^$|[\p{L}\p{N}]/u;
const MEANINGFUL_TEXT_MESSAGE = "Use letters or numbers, not just punctuation";

const meaningfulText = (min: number, minMessage: string) =>
    z.string().trim().min(min, minMessage).regex(MEANINGFUL_TEXT_PATTERN, MEANINGFUL_TEXT_MESSAGE);

export const jobDetailsBaseSchema = z.object({
    title: meaningfulText(3, "Job title is required"),
    role: meaningfulText(1, "Select or enter a role"),
    seniority: meaningfulText(1, "Select a seniority"),
    skillCategory: meaningfulText(0, "").optional(),
    company: z.string().min(1),
    location: meaningfulText(1, "Location is required"),
    employmentType: meaningfulText(1, "Select an employment type"),
    deadline: z
        .string()
        .optional()
        .refine(isDeadlineAfterToday, {
            message: "Deadline must be greater than current day",
        }),
    isRemoteFriendly: z.boolean().default(false),
    salaryFrom: z.preprocess(
        (val) => (val === "" || val === null || val === undefined || (typeof val === "number" && isNaN(val)) ? undefined : val),
        z.coerce.number().positive("Must be greater than 0").optional()
    ),
    salaryTo: z.preprocess(
        (val) => (val === "" || val === null || val === undefined || (typeof val === "number" && isNaN(val)) ? undefined : val),
        z.coerce.number().positive("Must be greater than 0").optional()
    ),
    aiUsePolicy: z.string().optional(),
    companyDescription: meaningfulText(0, "").optional(),
    skills: z.array(z.string().regex(MEANINGFUL_TEXT_PATTERN, MEANINGFUL_TEXT_MESSAGE)).default([]),
    description: meaningfulText(JOB_DESCRIPTION_MIN, `Give at least ${JOB_DESCRIPTION_MIN} characters so Gainday has enough to work with`)
        .max(JOB_DESCRIPTION_MAX, `Keep the job description under ${JOB_DESCRIPTION_MAX.toLocaleString("en-GB")} characters`),
    // Optional — the specific business problem this hire should help solve; feeds the AI
    // pipeline's "Problem" extraction separately from `description` (see extraction.node.ts on
    // the backend, which never invents a problem if this is left blank).
    businessProblem: meaningfulText(0, "")
        .max(BUSINESS_PROBLEM_MAX, `Keep it under ${BUSINESS_PROBLEM_MAX} characters`)
        .optional(),
})

//Job details schema refine
export const jobDetailsSchema = jobDetailsBaseSchema.refine(
    (data) => !data.salaryFrom || !data.salaryTo || Number(data.salaryTo) >= Number(data.salaryFrom),
    { message: "Salary to must be greater than salary from", path: ["salaryTo"] }
);

export type JobDetailsFormValues = z.infer<typeof jobDetailsBaseSchema>;

// The details fields that must be filled before the job can go further. Kept beside the schema so
// the list and its rules stay together. After a parse, these are validated so a missed one shows its
// error straight away.
export const JOB_DETAILS_REQUIRED_FIELDS = [
    "title",
    "role",
    "seniority",
    "location",
    "employmentType",
    "description",
] as const;




//Simulation builder — mirrors the backend's SimulationTask shape exactly (see
// gainday-backend/src/db/schema/simulations.schema.ts) so tasks round-trip through
// GET/PUT /simulations without a lossy field-mapping layer.
export const simulationTaskSchema = z.object({
    id: z.string(),
    // Null for a task added/regenerated via regenerateTask() that hasn't been accepted +
    // persisted to question_bank yet — it can't be graded until it has one.
    questionBankId: z.string().nullable(),
    taskType: z.string().min(1),
    category: z.string().min(1),
    title: z.string().min(1, "Task title is required"),
    expectedDurationMinutes: z.number().int().optional(),
    scenarioDescription: z.string().min(1, "Scenario is required"),
    questionPrompt: z.string().min(1, "Task prompt is required"),
    objectiveComponent: z.record(z.string(), z.unknown()).optional(),
    openEndedComponent: z.record(z.string(), z.unknown()).optional(),
    rubric: z.object({
        checklist: z.array(z.string()),
        gate: z.string().nullable(),
        authorisedCommitments: z.array(z.object({
            kind: z.enum(["CASH_REFUND", "STORE_CREDIT", "COMPENSATION", "ESCALATION"]),
            amount: z.number().nullable(),
        })).optional(),
    }).optional(),
    businessProblemDerived: z.boolean(),
    interfaceType: z.nativeEnum(InterfaceType),
    interfacePayload: z.record(z.string(), z.unknown()),
    inReview: z.boolean().optional(),
});

export const simulationBuilderSchema = z.object({
    tasks: z.array(simulationTaskSchema).min(1, "Add at least one task").max(4, "A simulation can have at most 4 tasks"),
});

export type SimulationBuilderFormValues = z.infer<typeof simulationBuilderSchema>;


export const jobPostingSchema = jobDetailsBaseSchema
    .merge(simulationBuilderSchema)
    .refine(
        (data) => !data.salaryFrom || !data.salaryTo || Number(data.salaryTo) >= Number(data.salaryFrom),
        { message: "Salary to must be greater than salary from ", path: ["salaryTo"] }
    )

// export const jobPostingSchema = jobDetailsBaseSchema;
export type JobPostingFormValues = z.infer<typeof jobPostingSchema>;
export type JobPostingFormInput = z.input<typeof jobPostingSchema>;

