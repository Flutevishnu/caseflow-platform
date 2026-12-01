import { Alert, Badge, Button } from "innovations-ui-kit";
import { useParams } from "react-router";
import { USERS, useCurrentUser } from "@/shared/auth/currentUser";
import { Skeleton } from "@/shared/ui/Skeleton";
import { useCase } from "../hooks/useCase";
import { useCaseEscalation } from "../hooks/useCaseEscalation";
import { can } from "../model/permissions";
import { CaseFlags } from "./CaseFlags";
import { ReasonForm } from "./ReasonForm";

export function CaseDetailPage() {
    const { id = "" } = useParams();
    const { user } = useCurrentUser();
    const { data: current, error, loading, retry } = useCase(id);
    const { escalate, deEscalate } = useCaseEscalation(id);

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
