import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { cmsApi } from "./api"
import type {
    CmsFaqRequest,
    CmsFeatureRequest,
    CmsHomeRequest,
    CmsPlanItemRequest,
    CmsStepRequest,
} from "./api"

export function useCmsHome() {
    return useQuery({
        queryKey: ["cms", "home"],
        queryFn: () => cmsApi.getHome(),
    })
}

export function useUpdateCmsHome() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: CmsHomeRequest) => cmsApi.updateHome(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "home"] })
        },
    })
}

export function useCmsFeatures() {
    return useQuery({
        queryKey: ["cms", "features"],
        queryFn: () => cmsApi.listFeatures(),
    })
}

export function useCreateCmsFeature() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: CmsFeatureRequest) => cmsApi.createFeature(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "features"] })
        },
    })
}

export function useUpdateCmsFeature() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            body,
        }: {
            id: string
            body: CmsFeatureRequest
        }) => cmsApi.updateFeature(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "features"] })
        },
    })
}

export function useDeleteCmsFeature() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => cmsApi.removeFeature(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "features"] })
        },
    })
}

export function useReorderCmsFeatures() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (ids: string[]) => cmsApi.reorderFeatures(ids),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "features"] })
        },
    })
}

export function useCmsSteps() {
    return useQuery({
        queryKey: ["cms", "steps"],
        queryFn: () => cmsApi.listSteps(),
    })
}

export function useCreateCmsStep() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: CmsStepRequest) => cmsApi.createStep(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "steps"] })
        },
    })
}

export function useUpdateCmsStep() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, body }: { id: string; body: CmsStepRequest }) =>
            cmsApi.updateStep(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "steps"] })
        },
    })
}

export function useDeleteCmsStep() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => cmsApi.removeStep(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "steps"] })
        },
    })
}

export function useReorderCmsSteps() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (ids: string[]) => cmsApi.reorderSteps(ids),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "steps"] })
        },
    })
}

export function useCmsFaqs() {
    return useQuery({
        queryKey: ["cms", "faqs"],
        queryFn: () => cmsApi.listFaqs(),
    })
}

export function useCreateCmsFaq() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: CmsFaqRequest) => cmsApi.createFaq(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "faqs"] })
        },
    })
}

export function useUpdateCmsFaq() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, body }: { id: string; body: CmsFaqRequest }) =>
            cmsApi.updateFaq(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "faqs"] })
        },
    })
}

export function useDeleteCmsFaq() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => cmsApi.removeFaq(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "faqs"] })
        },
    })
}

export function useReorderCmsFaqs() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (ids: string[]) => cmsApi.reorderFaqs(ids),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cms", "faqs"] })
        },
    })
}

export function useCmsPlanItems(planId: string | undefined) {
    return useQuery({
        queryKey: ["cms", "plan-items", planId],
        queryFn: () => cmsApi.listPlanItems(planId as string),
        enabled: planId !== undefined,
    })
}

export function useCreateCmsPlanItem() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: CmsPlanItemRequest) =>
            cmsApi.createPlanItem(body),
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["cms", "plan-items", variables.planId],
            })
        },
    })
}

export function useUpdateCmsPlanItem() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            body,
        }: {
            id: string
            body: CmsPlanItemRequest
        }) => cmsApi.updatePlanItem(id, body),
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["cms", "plan-items", variables.body.planId],
            })
        },
    })
}

export function useDeleteCmsPlanItem() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (item: { id: string; planId: string }) =>
            cmsApi.removePlanItem(item.id),
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["cms", "plan-items", variables.planId],
            })
        },
    })
}

export function useReorderCmsPlanItems() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ ids }: { planId: string; ids: string[] }) =>
            cmsApi.reorderPlanItems(ids),
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["cms", "plan-items", variables.planId],
            })
        },
    })
}
