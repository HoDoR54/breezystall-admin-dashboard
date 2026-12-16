import { useQuery } from "@tanstack/react-query"

import type { PageParams } from "@/lib/types"

import { usersApi } from "./api"

export function useUsers(params: PageParams) {
    return useQuery({
        queryKey: ["users", params],
        queryFn: () => usersApi.getAll(params),
    })
}
