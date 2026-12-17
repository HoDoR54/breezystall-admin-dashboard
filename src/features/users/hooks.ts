import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { PageParams } from "@/lib/types"

import { usersApi } from "./api"
import type { CreateUserRequest } from "./api"

export function useUsers(params: PageParams) {
    return useQuery({
        queryKey: ["users", params],
        queryFn: () => usersApi.getAll(params),
    })
}

export function useCreateUser() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: CreateUserRequest) => usersApi.create(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["users"] })
        },
    })
}
