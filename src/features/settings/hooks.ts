import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { mailSettingsApi } from "./api"
import type { UpdateMailSettingsRequest } from "./api"

export function useMailSettings() {
    return useQuery({
        queryKey: ["settings", "mail"],
        queryFn: () => mailSettingsApi.get(),
    })
}

export function useUpdateMailSettings() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: UpdateMailSettingsRequest) =>
            mailSettingsApi.update(body),
        onSuccess: (data) => {
            queryClient.setQueryData(["settings", "mail"], data)
        },
    })
}
