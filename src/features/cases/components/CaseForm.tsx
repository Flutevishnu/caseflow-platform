import { useState } from "react";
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

const toOptions = (values: readonly string[]) =>
    values.map((value) => ({ value, label: value.replace(/_/g, " ") }));

export function CaseForm({ initial, submitLabel, pending, fieldErrors = {}, customers, onSubmit }: CaseFormProps) {
    const [values, setValues] = useState(initial);
    const set = <K extends keyof CaseFormValues>(key: K, value: CaseFormValues[K]) =>
        setValues((previous) => ({ ...previous, [key]: value }));

    return (
        <form
            aria-label={submitLabel}
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit(values);
            }}
        >
            <TextField
                label="Title"
                value={values.title}
                onChange={(e) => set("title", e.target.value)}
                error={fieldErrors.title}
            />
            <TextField
                label="Description"
                value={values.description}
                onChange={(e) => set("description", e.target.value)}
                error={fieldErrors.description}
            />
            <Select
                label="Priority"
                options={toOptions(PRIORITY)}
                value={values.priority}
                onChange={(e) => set("priority", e.target.value as Case["priority"])}
                error={fieldErrors.priority}
            />
            <Select
                label="Category"
                options={toOptions(CATEGORY)}
                value={values.category}
                onChange={(e) => set("category", e.target.value as Case["category"])}
                error={fieldErrors.category}
            />
            {customers && (
                <Select
                    label="Customer"
                    options={[{ value: "", label: "Choose a customer" }, ...customers.map((c) => ({ value: c.id, label: c.name }))]}
                    value={values.customerId}
                    onChange={(e) => set("customerId", e.target.value)}
                    error={fieldErrors.customer_id}
                />
            )}
            <Button type="submit" loading={pending}>{submitLabel}</Button>
        </form>
    );
}
