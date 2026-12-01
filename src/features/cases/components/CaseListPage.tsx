import { Alert, Badge, Button, Checkbox, Pagination, Select, TextField } from "innovations-ui-kit";
import type { BadgeTone, SortState } from "innovations-ui-kit";
import { Link } from "react-router";
import { VirtualTable } from "@/shared/ui/VirtualTable";
import type { VirtualColumn } from "@/shared/ui/VirtualTable";
import "./CaseListPage.css";
import { CaseFlags } from "./CaseFlags";
import { CaseListSkeleton } from "./CaseListSkeleton";
import { useCaseFilters } from "../hooks/useCaseFilters";
import { useCases } from "../hooks/useCases";
import type { Case } from "../model/case";
import { PRIORITY, STATUS } from "../model/caseDto";

const humanize = (value: string) => value.replace(/_/g, " ");

const toOptions = (values: readonly string[]) => [
    { value: "", label: "All" },
    ...values.map((value) => ({ value, label: humanize(value) })),
];

const STATUS_TONE: Record<Case["status"], BadgeTone> = {
    new: "info",
    in_progress: "info",
    waiting_on_customer: "warning",
    resolved: "success",
    closed: "neutral",
};

const PRIORITY_TONE: Record<Case["priority"], BadgeTone> = {
    low: "neutral",
    medium: "info",
    high: "warning",
    urgent: "danger",
};

const columns: VirtualColumn<Case>[] = [
    {
        key: "reference",
        header: "Reference",
        width: "8rem",
        cell: (c) => <Link className="case-link" to={`/cases/${c.id}`}>{c.reference}</Link>,
        sortValue: (c) => c.reference,
    },
    { key: "title", header: "Title", cell: (c) => c.title },
    {
        key: "status",
        header: "Status",
        width: "13rem",
        cell: (c) => <Badge tone={STATUS_TONE[c.status]}>{humanize(c.status)}</Badge>,
    },
    { key: "flags", header: "Flags", width: "13rem", cell: (c) => <CaseFlags current={c} /> },
    {
        key: "priority",
        header: "Priority",
        width: "8rem",
        cell: (c) => <Badge tone={PRIORITY_TONE[c.priority]}>{c.priority}</Badge>,
        sortValue: (c) => PRIORITY.indexOf(c.priority),
    },
    {
        key: "created_at",
        header: "Created",
        width: "8rem",
        cell: (c) => c.createdAt.toLocaleDateString(),
        sortValue: (c) => c.createdAt.getTime(),
    },
];

export function CaseListPage() {
    const { q, status, priority, sort, page, pageSize, escalated, mockFail, mockDelay, update } = useCaseFilters();

    const { data, error, loading, retry } = useCases({
        q, status, priority, sort, page, pageSize, escalated, mockFail, mockDelay,
    });
    const cases = data?.items ?? [];
    const pageCount = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

    const sortState: SortState = {
        key: sort.replace(/^-/, ""),
        direction: sort.startsWith("-") ? "desc" : "asc",
    };

    return (
        <>
            {error && (
                <>
                    <Alert tone="danger" title="Could not load cases">{error}</Alert>
                    <Button onClick={retry}>Retry</Button>
                </>
            )}
            {!error && 
            <>
                <h1>Cases</h1>

                <form role="search" aria-label="Filter cases" onSubmit={(e) => e.preventDefault()}>
                    <TextField
                        label="Search"
                        type="search"
                        value={q}
                        onChange={(e) => update({ q: e.target.value }, { replace: true })}
                    />
                    <Select
                        label="Status"
                        options={toOptions(STATUS)}
                        value={status}
                        onChange={(e) => update({ status: e.target.value })}
                    />
                    <Select
                        label="Priority"
                        options={toOptions(PRIORITY)}
                        value={priority}
                        onChange={(e) => update({ priority: e.target.value })}
                    />
                    <Checkbox
                        label="Escalated only"
                        checked={escalated}
                        onChange={(e) => update({ escalated: e.target.checked ? "true" : "" })}
                    />
                </form>



                {loading && !data ? (
                    <CaseListSkeleton />
                ) : (
                    <>
                        <VirtualTable
                            caption="Cases"
                            columns={columns}
                            rows={cases}
                            getRowId={(c) => c.id}
                            sort={sortState}
                            onSortChange={(next) =>
                                update({ sort: next ? `${next.direction === "desc" ? "-" : ""}${next.key}` : "" })
                            }
                            emptyMessage="No cases match your filters."
                        />

                        <Pagination
                            page={page}
                            pageCount={pageCount}
                            onPageChange={(next) => update({ page: next === 1 ? "" : String(next) })}
                            aria-label="Case list pages"
                        />
                    </>
                )}
            </>
            }
            
        </>
    );
}
