import { api } from "@/lib/api"
import type { ApiResponse } from "@/lib/types"

export interface MailSettings {
    enabled: boolean
    host: string | null
    port: number | null
    username: string | null
    from: string | null
    passwordConfigured: boolean
}

export interface UpdateMailSettingsRequest {
    enabled: boolean
    host: string | null
    port: number | null
    username: string | null
    password?: string
    from: string | null
}

export const mailSettingsApi = {
    get: () =>
        api
            .get<ApiResponse<MailSettings>>("/platform/settings/mail")
            .then((res) => res.data.data),

    update: (body: UpdateMailSettingsRequest) =>
        api
            .put<ApiResponse<MailSettings>>("/platform/settings/mail", body)
            .then((res) => res.data.data),
}
