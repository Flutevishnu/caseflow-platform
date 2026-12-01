import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button, Select, TextField } from "innovations-ui-kit";
import type { Customer } from "../api/casesApi";
import type { Case } from "../model/case";
import { CATEGORY, PRIORITY } from "../model/caseDto";

export type CaseFormValues = {
    title: string;
    description: string;
    priority: Case["priority"];
    category: Case["category"];
    customerId: string;
};

type CaseFormProps = {
    initial: CaseFormValues;
    submitLabel: string;
    pending: boolean;
    fieldErrors?: Record<string, string>;
    customers?: Customer[];
    onSubmit: (values: CaseFormValues) => void;
};

const editSchema = z.object({
    title: z.string().trim().min(5, "Enter at least 5 characters").max(120, "Enter at most 120 characters"),
    description: z.string().max(4000, "Enter at most 4000 characters"),
    priority: z.enum(PRIORITY),
    category: z.enum(CATEGORY),
    customerId: z.string(),
});
const createSchema = editSchema.extend({ customerId: z.string().min(1, "Choose a customer") });

const toOptions = (values: readonly string[]) =>
    values.map((value) => ({ value, label: value.replace(/_/g, " ") }));

export function CaseForm({ initial, submitLabel, pending, fieldErrors = {}, customers, onSubmit }: CaseFormProps) {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<CaseFormValues>({
        resolver: zodResolver(customers ? createSchema : editSchema),
        defaultValues: initial,
    });

    useEffect(() => {
        for (const [field, message] of Object.entries(fieldErrors)) {
            setError((field === "customer_id" ? "customerId" : field) as keyof CaseFormValues, { message });
        }
    }, [fieldErrors, setError]);

    return (
        <form aria-label={submitLabel} onSubmit={handleSubmit(onSubmit)}>
            <TextField label="Title" error={errors.title?.message} {...register("title")} />
            <TextField label="Description" error={errors.description?.message} {...register("description")} />
            <Select
                label="Priority"
                options={toOptions(PRIORITY)}
                error={errors.priority?.message}
                {...register("priority")}
            />
            <Select
                label="Category"
                options={toOptions(CATEGORY)}
                error={errors.category?.message}
                {...register("category")}
            />
            {customers && (
                <Select
                    label="Customer"
                    options={[{ value: "", label: "Choose a customer" }, ...customers.map((c) => ({ value: c.id, label: c.name }))]}
                    error={errors.customerId?.message}
                    {...register("customerId")}
                />
            )}
            <Button type="submit" loading={pending}>{submitLabel}</Button>
        </form>
    );
}
