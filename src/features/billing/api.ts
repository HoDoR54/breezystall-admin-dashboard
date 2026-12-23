import { api } from "@/lib/api"
import type { ApiResponse, PageParams, PageResponse } from "@/lib/types"

export type BillingInterval = "MONTHLY" | "YEARLY"

export type SubscriptionStatus =
    | "PENDING"
    | "TRIALING"
    | "ACTIVE"
    | "PAST_DUE"
    | "CANCELED"
    | "EXPIRED"

export interface BillingFeature {
    id: string
    code: string
    name: string
    category: string | null
    description: string | null
    active: boolean
    createdAt: string
    updatedAt: string
}

export interface FeatureRequest {
    code: string
    name: string
    category?: string | null
    description?: string | null
    active?: boolean
}

export interface PlanPrice {
    id: string
    interval: BillingInterval
    amount: number
    currency: string
    active: boolean
    createdAt: string
    updatedAt: string
}

export interface PlanFeature {
    id: string
    featureId: string
    featureCode: string
    featureName: string
    limitValue: number | null
    config: Record<string, unknown> | null
}

export interface Plan {
    id: string
    slug: string
    name: string
    description: string | null
    trialDays: number | null
    active: boolean
    isRecommended: boolean
    sortOrder: number
    prices: PlanPrice[]
    features: PlanFeature[]
    createdAt: string
    updatedAt: string
}

export interface PlanPriceRequest {
    interval: BillingInterval
    amount: number
    currency: string
    active?: boolean
}

export interface PlanFeatureRequest {
    featureId: string
    limitValue?: number | null
    config?: Record<string, unknown> | null
}

export interface PlanRequest {
    slug?: string | null
    name: string
    description?: string | null
    trialDays?: number | null
    active?: boolean
    isRecommended?: boolean | null
    sortOrder?: number | null
    prices: PlanPriceRequest[]
    features?: PlanFeatureRequest[]
}

export interface Subscription {
    id: string
    tenantId: string
    tenantName: string
    tenantSlug: string
    planId: string
    planName: string
    planSlug: string
    planPriceId: string
    interval: BillingInterval
    amount: number
    currency: string
    status: SubscriptionStatus
    trialEndsAt: string | null
    currentPeriodStart: string | null
    currentPeriodEnd: string | null
    cancelAtPeriodEnd: boolean
    startedAt: string | null
    endedAt: string | null
    notes: string | null
    createdAt: string
    updatedAt: string
}

export interface SubscriptionRequest {
    planId: string
    interval: BillingInterval
    trialDays?: number | null
    notes?: string | null
}

export interface SubscriptionStatusRequest {
    status: SubscriptionStatus
}

export interface SubscriptionCancelRequest {
    immediate?: boolean
}

export const featuresApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<BillingFeature>>("/platform/features", {
                params,
            })
            .then((res) => res.data),

    getById: (id: string) =>
        api
            .get<ApiResponse<BillingFeature>>(`/platform/features/${id}`)
            .then((res) => res.data.data),

    create: (body: FeatureRequest) =>
        api
            .post<ApiResponse<BillingFeature>>("/platform/features", body)
            .then((res) => res.data.data),

    update: (id: string, body: FeatureRequest) =>
        api
            .put<ApiResponse<BillingFeature>>(`/platform/features/${id}`, body)
            .then((res) => res.data.data),

    remove: (id: string) => api.delete(`/platform/features/${id}`),
}

export const plansApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<Plan>>("/platform/plans", { params })
            .then((res) => res.data),

    getById: (id: string) =>
        api
            .get<ApiResponse<Plan>>(`/platform/plans/${id}`)
            .then((res) => res.data.data),

    create: (body: PlanRequest) =>
        api
            .post<ApiResponse<Plan>>("/platform/plans", body)
            .then((res) => res.data.data),

    update: (id: string, body: PlanRequest) =>
        api
            .put<ApiResponse<Plan>>(`/platform/plans/${id}`, body)
            .then((res) => res.data.data),

    remove: (id: string) => api.delete(`/platform/plans/${id}`),

    activate: (id: string) =>
        api
            .post<ApiResponse<Plan>>(`/platform/plans/${id}/activate`)
            .then((res) => res.data.data),

    deactivate: (id: string) =>
        api
            .post<ApiResponse<Plan>>(`/platform/plans/${id}/deactivate`)
            .then((res) => res.data.data),

    toggleRecommended: (id: string) =>
        api
            .post<ApiResponse<Plan>>(
                `/platform/plans/${id}/toggle-recommended`
            )
            .then((res) => res.data.data),
}

export const subscriptionsApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<Subscription>>("/platform/subscriptions", {
                params,
            })
            .then((res) => res.data),

    getById: (id: string) =>
        api
            .get<ApiResponse<Subscription>>(`/platform/subscriptions/${id}`)
            .then((res) => res.data.data),

    getByTenant: (tenantId: string) =>
        api
            .get<ApiResponse<Subscription>>(
                `/platform/tenants/${tenantId}/subscription`
            )
            .then((res) => res.data.data),

    create: (tenantId: string, body: SubscriptionRequest) =>
        api
            .post<ApiResponse<Subscription>>(
                `/platform/tenants/${tenantId}/subscription`,
                body
            )
            .then((res) => res.data.data),

    updateStatus: (id: string, body: SubscriptionStatusRequest) =>
        api
            .put<ApiResponse<Subscription>>(
                `/platform/subscriptions/${id}/status`,
                body
            )
            .then((res) => res.data.data),

    cancel: (id: string, body?: SubscriptionCancelRequest) =>
        api
            .post<ApiResponse<Subscription>>(
                `/platform/subscriptions/${id}/cancel`,
                body ?? {}
            )
            .then((res) => res.data.data),
}
