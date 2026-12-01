import { Alert } from "innovations-ui-kit";
import { useNavigate } from "react-router";
import { useCurrentUser } from "@/shared/auth/currentUser";
import { ApiError } from "../api/casesApi";
import { useCreateCase } from "../hooks/useCreateCase";
import { useCustomers } from "../hooks/useCustomers";
import { can } from "../model/permissions";
import { CaseForm } from "./CaseForm";
import type { CaseFormValues } from "./CaseForm";

const EMPTY: CaseFormValues = { title: "", description: "", priority: "medium", category: "question", customerId: "" };

export function CaseNewPage() {
    const { user } = useCurrentUser();
    const navigate = useNavigate();
    const { data: customers } = useCustomers();
    const create = useCreateCase();

    return (
        <>
            <h1>New case</h1>

            {!can(user, "create") ? (
                <Alert tone="warning" title="Not allowed">Your role cannot create cases.</Alert>
            ) : (
                <>
                    {create.error && (
                        <Alert tone="danger" title="Could not create the case">{create.error.message}</Alert>
                    )}
                    <CaseForm
                        initial={EMPTY}
                        submitLabel="Create case"
                        customers={customers ?? []}
                        pending={create.isPending}
                        fieldErrors={create.error instanceof ApiError ? create.error.fields : {}}
                        onSubmit={(values) =>
                            create.mutate(values, { onSuccess: (created) => navigate(`/cases/${created.id}`) })
                        }
                    />
                </>
            )}
        </>
    );
}
