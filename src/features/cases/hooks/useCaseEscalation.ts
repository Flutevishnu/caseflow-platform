import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "@/shared/auth/currentUser";
import { deEscalateCase, escalateCase } from "../api/casesApi";
import type { Case } from "../model/case";
import { caseKey } from "./useCase";
import { casesKey } from "./useCases";

export function useCaseEscalation(id: string) {
    const queryClient = useQueryClient();
    const { user } = useCurrentUser();

    const onSuccess = (updated: Case) => {
        queryClient.setQueryData(caseKey(id), updated);
        void queryClient.invalidateQueries({ queryKey: casesKey });
    };

    const escalate = useMutation({
        mutationFn: (reason: string) => escalateCase(id, reason, user.id),
        onSuccess,
    });
    const deEscalate = useMutation({
        mutationFn: (reason: string) => deEscalateCase(id, reason, user.id),
        onSuccess,
    });

    return { escalate, deEscalate };
}
