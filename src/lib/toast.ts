import { toast } from "sonner"

import { ApiError } from "./types"

export interface ToastOptions {
    /** Time in ms before the toast disappears. Pass `Infinity` to keep it until dismissed. */
    disappearAfter?: number
    description?: string
}

function toSonnerOptions(options?: ToastOptions) {
    return {
        duration: options?.disappearAfter,
        description: options?.description,
    }
}

export function toastSuccess(message: string, options?: ToastOptions) {
    return toast.success(message, toSonnerOptions(options))
}

export function toastError(message: string, options?: ToastOptions) {
    return toast.error(message, toSonnerOptions(options))
}

export function toastWarning(message: string, options?: ToastOptions) {
    return toast.warning(message, toSonnerOptions(options))
}

export function toastInfo(message: string, options?: ToastOptions) {
    return toast.info(message, toSonnerOptions(options))
}

export function toastApiError(
    error: unknown,
    fallback = "Something went wrong."
) {
    return toastError(
        error instanceof ApiError ? error.message : fallback
    )
}
