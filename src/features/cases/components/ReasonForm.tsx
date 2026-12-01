import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Alert, Button, TextField } from "innovations-ui-kit";

const reasonSchema = z.object({
    reason: z.string().trim().min(10, "Enter at least 10 characters").max(500, "Enter at most 500 characters"),
});

type ReasonFormProps = {
    label: string;
    submitLabel: string;
    pending: boolean;
    serverError?: string;
    onSubmit: (reason: string) => void;
};

export function ReasonForm({ label, submitLabel, pending, serverError, onSubmit }: ReasonFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<z.infer<typeof reasonSchema>>({
        resolver: zodResolver(reasonSchema),
        defaultValues: { reason: "" },
    });

    return (
        <form aria-label={submitLabel} onSubmit={handleSubmit(({ reason }) => onSubmit(reason))}>
            <TextField label={label} error={errors.reason?.message} {...register("reason")} />
            <Button type="submit" loading={pending}>{submitLabel}</Button>
            {serverError && <Alert tone="danger" title="Could not save">{serverError}</Alert>}
        </form>
    );
}
