import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";

/** The industries (closed list) and the sub-roles already used under each. */
export interface RoleOptions {
    industries: string[];
    subRolesByIndustry: Record<string, string[]>;
}

export const useRoleOptions = () =>
    useQuery({
        queryKey: ["employer", "role-options"],
        queryFn: async () => {
            const { data } = await apiClient.get<RoleOptions>("/jobs/role-options");
            return data;
        },
        staleTime: 5 * 60_000,
    });
