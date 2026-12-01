import { Badge } from "innovations-ui-kit";
import type { Case } from "../model/case";
import { isOverdue } from "../model/isOverdue";
import "./CaseFlags.css";

export function CaseFlags({ current }: { current: Case }) {
    return (
        <span className="case-flags">
            {current.escalation && <Badge tone="warning" >Escalated</Badge>}
            {isOverdue(current) && <Badge tone="danger" >Overdue</Badge>}
        </span>
    );
}
