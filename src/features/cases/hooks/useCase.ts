import { useQuery } from "@tanstack/react-query";
import { ApiError, fetchCase } from "../api/casesApi";

export const caseKey = (id: string) => ["case", id] as const;

export function useCase(id: string) {
    const query = useQuery({
        queryKey: caseKey(id),
        queryFn: ({ signal }) => fetchCase(id, signal),
    });

    return {
        data: query.data,
        error: query.error?.message,
        notFound: query.error instanceof ApiError && query.error.status === 404,
        loading: query.isPending,
        retry: () => void query.refetch(),
    };
}
