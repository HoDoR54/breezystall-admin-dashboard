import axios, { AxiosError } from "axios"
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios"

import type { ApiErrorBody, ApiResponse } from "./types"
import { ApiError } from "./types"
import { useAuthStore } from "@/features/auth/store"
import type { AuthSession } from "@/features/auth/api"

const API_VERSION = "v1"

function resolveBaseUrl(): string {
    const configured = import.meta.env.VITE_API_BASE_URL
    // Empty string → same-origin requests (relies on the Vite /api proxy, e.g. when tunneling).
    if (configured === "") return `/api/${API_VERSION}`
    const origin = configured ?? "http://localhost:8080"
    return `${origin.replace(/\/+$/, "")}/api/${API_VERSION}`
}

export const api = axios.create({
    baseURL: resolveBaseUrl(),
    headers: { "Content-Type": "application/json" },
})

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

// Public auth endpoints that must never trigger the refresh-and-retry flow.
const NO_RETRY_PATTERN = /\/platform\/auth\/(login|refresh|logout)/

api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export function toApiError(error: unknown): ApiError {
    if (error instanceof ApiError) return error
    if (axios.isAxiosError(error)) {
        const body = error.response?.data as ApiErrorBody | undefined
        const status = error.response?.status ?? 0
        if (body && typeof body === "object" && "message" in body) {
            return new ApiError(status, body.message, {
                errorCode: body.errorCode,
                path: body.path,
                validationErrors: body.validationErrors,
            })
        }
        return new ApiError(status, error.message)
    }
    return new ApiError(0, error instanceof Error ? error.message : "Unknown error")
}

function redirectToLogin() {
    if (!window.location.pathname.startsWith("/login")) {
        window.location.assign("/login")
    }
}

let refreshPromise: Promise<string> | null = null
let refreshTimer: ReturnType<typeof setTimeout> | null = null

async function refreshSession(): Promise<string> {
    const { refreshToken, setSession, clear } = useAuthStore.getState()
    if (!refreshToken) {
        clear()
        redirectToLogin()
        throw new ApiError(401, "No refresh token available")
    }

    refreshPromise ??= axios
        .post<ApiResponse<AuthSession>>(
            `${resolveBaseUrl()}/platform/auth/refresh`,
            { refreshToken }
        )
        .then((res: AxiosResponse<ApiResponse<AuthSession>>) => {
            const session = res.data.data
            setSession(session)
            scheduleRefresh(session.expiresIn)
            return session.accessToken
        })
        .catch((error: unknown) => {
            useAuthStore.getState().clear()
            redirectToLogin()
            throw toApiError(error)
        })
        .finally(() => {
            refreshPromise = null
        })

    return refreshPromise
}

export function scheduleRefresh(expiresInSeconds: number) {
    if (refreshTimer) clearTimeout(refreshTimer)
    const delay = Math.max(expiresInSeconds * 1000 - 60_000, 5_000)
    refreshTimer = setTimeout(() => {
        refreshSession().catch(() => {})
    }, delay)
}

export function scheduleRefreshAt(expiresAt: number) {
    scheduleRefresh(Math.max((expiresAt - Date.now()) / 1000, 0))
}

api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const config = error.config as RetriableConfig | undefined
        const isAuthEndpoint = config?.url ? NO_RETRY_PATTERN.test(config.url) : false

        if (
            error.response?.status !== 401 ||
            !config ||
            config._retried ||
            isAuthEndpoint
        ) {
            return Promise.reject(toApiError(error))
        }

        config._retried = true
        try {
            const accessToken = await refreshSession()
            config.headers.Authorization = `Bearer ${accessToken}`
            return api(config)
        } catch (refreshError) {
            return Promise.reject(toApiError(refreshError))
        }
    }
)
