import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, TextField } from "innovations-ui-kit";

const MIN_LENGTH = 10;
const MAX_LENGTH = 500;

type ReasonFormProps = {
    label: string;
    submitLabel: string;
    pending: boolean;
    serverError?: string;
    onSubmit: (reason: string) => void;
};

export function ReasonForm({ label, submitLabel, pending, serverError, onSubmit }: ReasonFormProps) {
    const [reason, setReason] = useState("");
    const [error, setError] = useState<string>();

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        const trimmed = reason.trim();
        if (trimmed.length < MIN_LENGTH) {
            setError(`Enter at least ${MIN_LENGTH} characters`);
            return;
        }
        if (trimmed.length > MAX_LENGTH) {
            setError(`Enter at most ${MAX_LENGTH} characters`);
            return;
        }
        setError(undefined);
        onSubmit(trimmed);
    }

    return (
        <form aria-label={submitLabel} onSubmit={handleSubmit}>
            <TextField label={label} value={reason} onChange={(e) => setReason(e.target.value)} error={error} />
            <Button type="submit" loading={pending}>{submitLabel}</Button>
            {serverError && <Alert tone="danger" title="Could not save">{serverError}</Alert>}
        </form>
    );
}
