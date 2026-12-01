import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchCases } from "../api/casesApi";
import type { CaseListParams } from "../api/casesApi";

export const casesKey = ["cases"] as const;

export function useCases(params: CaseListParams) {
    const query = useQuery({
        queryKey: [...casesKey, params],
        queryFn: ({ signal }) => fetchCases(params, signal),
        placeholderData: keepPreviousData,
    });

    return {
        data: query.data,
        error: query.error?.message,
        loading: query.isPending,
        retry: () => void query.refetch(),
    };
}
