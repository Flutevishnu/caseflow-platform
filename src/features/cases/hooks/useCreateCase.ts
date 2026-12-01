import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCase } from "../api/casesApi";
import { casesKey } from "./useCases";

export function useCreateCase() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createCase,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: casesKey }),
    });
}
