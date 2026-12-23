import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { PageParams } from "@/lib/types"

import {
    featuresApi,
    plansApi,
    subscriptionsApi,
} from "./api"
import type {
    FeatureRequest,
    PlanRequest,
    SubscriptionCancelRequest,
    SubscriptionRequest,
    SubscriptionStatusRequest,
} from "./api"

export function useFeatures(params: PageParams) {
    return useQuery({
        queryKey: ["features", params],
        queryFn: () => featuresApi.getAll(params),
    })
}

export function useFeature(id: string | undefined) {
    return useQuery({
        queryKey: ["features", "detail", id],
        queryFn: () => featuresApi.getById(id as string),
        enabled: id !== undefined,
    })
}

export function useCreateFeature() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: FeatureRequest) => featuresApi.create(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["features"] })
        },
    })
}

export function useUpdateFeature() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, body }: { id: string; body: FeatureRequest }) =>
            featuresApi.update(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["features"] })
        },
    })
}

export function useDeleteFeature() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => featuresApi.remove(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["features"] })
        },
    })
}

export function usePlans(params: PageParams) {
    return useQuery({
        queryKey: ["plans", params],
        queryFn: () => plansApi.getAll(params),
    })
}

export function usePlan(id: string | undefined) {
    return useQuery({
        queryKey: ["plans", "detail", id],
        queryFn: () => plansApi.getById(id as string),
        enabled: id !== undefined,
    })
}

export function useCreatePlan() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: PlanRequest) => plansApi.create(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["plans"] })
        },
    })
}

export function useUpdatePlan() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, body }: { id: string; body: PlanRequest }) =>
            plansApi.update(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["plans"] })
        },
    })
}

export function useDeletePlan() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => plansApi.remove(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["plans"] })
        },
    })
}

export function useSetPlanActive() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, active }: { id: string; active: boolean }) =>
            active ? plansApi.activate(id) : plansApi.deactivate(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["plans"] })
        },
    })
}

export function useTogglePlanRecommended() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => plansApi.toggleRecommended(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["plans"] })
        },
    })
}

export function useSubscriptions(params: PageParams) {
    return useQuery({
        queryKey: ["subscriptions", params],
        queryFn: () => subscriptionsApi.getAll(params),
    })
}

export function useSubscription(id: string | undefined) {
    return useQuery({
        queryKey: ["subscriptions", "detail", id],
        queryFn: () => subscriptionsApi.getById(id as string),
        enabled: id !== undefined,
    })
}

export function useCreateSubscription() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            tenantId,
            body,
        }: {
            tenantId: string
            body: SubscriptionRequest
        }) => subscriptionsApi.create(tenantId, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["subscriptions"] })
        },
    })
}

export function useUpdateSubscriptionStatus() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            body,
        }: {
            id: string
            body: SubscriptionStatusRequest
        }) => subscriptionsApi.updateStatus(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["subscriptions"] })
        },
    })
}

export function useCancelSubscription() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            body,
        }: {
            id: string
            body?: SubscriptionCancelRequest
        }) => subscriptionsApi.cancel(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["subscriptions"] })
        },
    })
}
