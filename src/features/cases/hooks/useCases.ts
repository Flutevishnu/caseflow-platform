import { useEffect, useState } from "react";
import { fetchCases } from "../api/casesApi";
import type { CaseListParams, CaseListResult } from "../api/casesApi";

type Result = { requestId: string; data?: CaseListResult; error?: string };

export function useCases(params: CaseListParams) {
    const [attempt, setAttempt] = useState<number>(0);
    const key = JSON.stringify(params);
    const requestId = `${key}#${attempt}`;
    const [result, setResult] = useState<Result | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        fetchCases(JSON.parse(key) as CaseListParams, controller.signal)
            .then((data) => setResult({ requestId, data }))
            .catch((error: Error) => {
                if (!controller.signal.aborted) setResult({ requestId, error: error.message });
            });
        return () => controller.abort();
    }, [key, requestId]);

    return {
        data: result?.data,
        error: result?.requestId === requestId ? result.error : undefined,
        loading: result?.requestId !== requestId,
        retry: () => setAttempt((n) => n + 1),
    };
}
