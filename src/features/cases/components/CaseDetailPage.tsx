import { Alert, Badge, Button } from "innovations-ui-kit";
import { useParams } from "react-router";
import { USERS, useCurrentUser } from "@/shared/auth/currentUser";
import { Skeleton } from "@/shared/ui/Skeleton";
import { ApiError } from "../api/casesApi";
import { useCase } from "../hooks/useCase";
import { useCaseEscalation } from "../hooks/useCaseEscalation";
import { useUpdateCase } from "../hooks/useUpdateCase";
import { can } from "../model/permissions";
import { availableTransitions } from "../model/transitions";
import { CaseFlags } from "./CaseFlags";
import { CaseForm } from "./CaseForm";
import { ReasonForm } from "./ReasonForm";

export function CaseDetailPage() {
    const { id = "" } = useParams();
    const { user } = useCurrentUser();
    const { data: current, error, notFound, loading, retry } = useCase(id);
    const { escalate, deEscalate } = useCaseEscalation(id);
    const update = useUpdateCase(id);

    if (notFound) {
        return (
            <>
                <Alert tone="danger" title="Case not found">No case exists with this ID.</Alert>
                <Button onClick={() => window.location.href = `${import.meta.env.BASE_URL}cases`}>Go to cases</Button>
            </>
        
        )
    }

    if (error) {
        return (
            <>
                <Alert tone="danger" title="Could not load case">{error}</Alert>
                <Button onClick={retry}>Retry</Button>
            </>
        );
    }

    if (loading || !current) {
        return (
            <div role="status" aria-busy="true" aria-label="Loading case">
                <Skeleton width="40%" height="2rem" />
                <Skeleton width="70%" />
            </div>
        );
    }

    const escalatedBy = current.escalation
        ? (USERS.find((candidate) => candidate.id === current.escalation?.escalatedBy)?.name ??
          current.escalation.escalatedBy)
        : null;

    return (
        <>
            <h1>Case {current.reference}</h1>
            <p>{current.title}</p>
            <Badge>{current.status.replace(/_/g, " ")}</Badge> <CaseFlags current={current} />

            {update.error && <Alert tone="danger" title="Could not update the case">{update.error.message}</Alert>}

            {availableTransitions(user, current).map((transition) => (
                <Button key={transition.status} onClick={() => update.mutate({ status: transition.status })}>
                    {transition.label}
                </Button>
            ))}

            {can(user, "edit", current) && (
                <CaseForm
                    key={current.id}
                    initial={{
                        title: current.title,
                        description: current.description,
                        priority: current.priority,
                        category: current.category,
                        customerId: "",
                    }}
                    submitLabel="Save changes"
                    pending={update.isPending}
                    fieldErrors={update.error instanceof ApiError ? update.error.fields : {}}
                    onSubmit={({ title, description, priority, category }) =>
                        update.mutate({ title, description, priority, category })
                    }
                />
            )}

            {current.escalation && (
                <Alert tone="warning">
                    {current.escalation.reason} (by {escalatedBy} on {current.escalation.escalatedAt.toLocaleString()})
                </Alert>
            )}

            {can(user, "escalate", current) && (
                <ReasonForm
                    label="Escalation reason"
                    submitLabel="Escalate"
                    pending={escalate.isPending}
                    serverError={escalate.error?.message}
                    onSubmit={(reason) => escalate.mutate(reason)}
                />
            )}
            {can(user, "de_escalate", current) && (
                <ReasonForm
                    label="De-escalation reason"
                    submitLabel="De-escalate"
                    pending={deEscalate.isPending}
                    serverError={deEscalate.error?.message}
                    onSubmit={(reason) => deEscalate.mutate(reason)}
                />
            )}
        </>
    );
}
