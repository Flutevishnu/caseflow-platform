import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCase } from "../api/casesApi";
import type { CaseChanges } from "../api/casesApi";
import type { Case } from "../model/case";
import { caseKey } from "./useCase";
import { casesKey } from "./useCases";

export function useUpdateCase(id: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (changes: CaseChanges) => updateCase(id, changes),
        onMutate: async (changes) => {
            await queryClient.cancelQueries({ queryKey: caseKey(id) });
            const previous = queryClient.getQueryData<Case>(caseKey(id));
            if (previous) queryClient.setQueryData(caseKey(id), { ...previous, ...changes });
            return { previous };
        },
        onError: (_error, _changes, context) => {
            if (context?.previous) queryClient.setQueryData(caseKey(id), context.previous);
        },
        onSettled: () => {
            void queryClient.invalidateQueries({ queryKey: caseKey(id) });
            void queryClient.invalidateQueries({ queryKey: casesKey });
        },
    });
}
