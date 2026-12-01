import { Skeleton } from "@/shared/ui/Skeleton";
import "./CaseListSkeleton.css";

const ROWS = 8;

export function CaseListSkeleton() {
    return (
        <div className="case-list-skeleton" role="status" aria-busy="true" aria-label="Loading cases">
            {Array.from({ length: ROWS }, (_, row) => (
                <div className="case-list-skeleton__row" key={row}>
                    <Skeleton width="70%" />
                    <Skeleton />
                    <Skeleton width="60%" />
                    <Skeleton width="50%" />
                    <Skeleton width="60%" />
                </div>
            ))}
        </div>
    );
}
