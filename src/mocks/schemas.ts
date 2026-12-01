import * as z from "zod";
import { CATEGORY, PRIORITY, STATUS } from "@/features/cases";
import { customers, users } from "./seed";

export const SORT_FIELDS = ["created_at", "updated_at", "priority", "reference"] as const;
export type SortField = (typeof SORT_FIELDS)[number];

const title = z
    .string({ error: "Enter at least 5 characters" })
    .trim()
    .min(5, "Enter at least 5 characters")
    .max(120, "Enter at most 120 characters");
const description = z.string({ error: "Enter a description" }).max(4000, "Enter at most 4000 characters");
const priority = z.enum(PRIORITY, { error: "Choose a priority" });
const category = z.enum(CATEGORY, { error: "Choose a category" });
const status = z.enum(STATUS, { error: "Choose a valid status" });
const tags = z.array(z.string(), { error: "Tags must be a list of text" });
const dueAt = z.iso.datetime({ error: "Enter a valid date" }).nullable();
const assigneeId = z
    .string()
    .refine((id) => users.some((user) => user.id === id), "Choose a valid assignee")
    .nullable();
const customerId = z
    .string({ error: "Choose a customer" })
    .refine((id) => customers.some((customer) => customer.id === id), "Choose a customer");

const bodyError = { error: "Request body must be a JSON object" };

export const createCaseSchema = z.object(
    {
        title,
        description,
        priority,
        category,
        customer_id: customerId,
        tags: tags.optional(),
        due_at: dueAt.optional(),
    },
    bodyError,
);

export const updateCaseSchema = z
    .object(
        { title, description, priority, category, tags, due_at: dueAt, assignee_id: assigneeId, status },
        bodyError,
    )
    .partial();

export const escalationBodySchema = z.object(
    {
        reason: z
            .string({ error: "Enter a reason" })
            .trim()
            .min(10, "Enter at least 10 characters")
            .max(500, "Enter at most 500 characters"),
    },
    bodyError,
);

const commaList =<T extends string>(values: readonly [T, ...T[]], label: string) =>
    z
        .string()
        .optional()
        .transform((value) => (value ? value.split(",").map((part) => part.trim()).filter(Boolean) : []))
        .pipe(z.array(z.enum(values, { error: (issue) => `Unknown ${label} "${String(issue.input)}"` })));

const isSortField = (value: string): value is SortField => (SORT_FIELDS as readonly string[]).includes(value);

export const listQuerySchema = z.object({
    page: z.coerce.number().int().min(1).catch(1),
    page_size: z.coerce.number().int().min(1).catch(20).transform((value) => Math.min(value, 1000)),
    q: z.string().catch("").transform((value) => value.trim().toLowerCase()),
    status: commaList(STATUS, "status"),
    priority: commaList(PRIORITY, "priority"),
    escalated: z.string().optional().transform((value) => value === "true"),
    sort: z
        .string()
        .default("-created_at")
        .refine((value) => isSortField(value.replace(/^-/, "")), `Sort must be one of: ${SORT_FIELDS.join(", ")}`)
        .transform((value) => ({
            field: value.replace(/^-/, "") as SortField,
            descending: value.startsWith("-"),
        })),
});

export function toFields(error: z.ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) {
        fields[String(issue.path[0] ?? "body")] ??= issue.message;
    }
    return fields;
}
