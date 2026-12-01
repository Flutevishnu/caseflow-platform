import { useQuery } from "@tanstack/react-query";
import { fetchCustomers } from "../api/casesApi";

export function useCustomers() {
    return useQuery({
        queryKey: ["customers"],
        queryFn: ({ signal }) => fetchCustomers(signal),
    });
}
