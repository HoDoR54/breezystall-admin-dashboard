import { api } from "@/lib/api"
import type { ApiResponse } from "@/lib/types"

export interface CmsHome {
    id: string
    headline: string
    headlineAccent: string | null
    subheadline: string | null
    desktopImageUrl: string | null
    mobileImageUrl: string | null
    createdAt: string
    updatedAt: string
}

export interface CmsFeature {
    id: string
    title: string
    description: string | null
    sortOrder: number
    createdAt: string
    updatedAt: string
}

export interface CmsStep {
    id: string
    title: string
    description: string | null
    sortOrder: number
    createdAt: string
    updatedAt: string
}

export interface CmsFaq {
    id: string
    question: string
    answer: string
    sortOrder: number
    createdAt: string
    updatedAt: string
}

export interface CmsPlanItem {
    id: string
    planId: string
    featureId: string
    featureCode: string
    featureName: string
    label: string | null
    sortOrder: number
    visible: boolean
    createdAt: string
    updatedAt: string
}

export interface CmsFeatureRequest {
    title: string
    description?: string | null
    sortOrder?: number | null
}

export interface CmsStepRequest {
    title: string
    description?: string | null
    sortOrder?: number | null
}

export interface CmsFaqRequest {
    question: string
    answer: string
    sortOrder?: number | null
}

export interface CmsPlanItemRequest {
    planId: string
    featureId: string
    label?: string | null
    sortOrder?: number | null
    visible?: boolean | null
}

export interface CmsHomeRequest {
    headline: string
    headlineAccent?: string | null
    subheadline?: string | null
    desktopImage?: File | null
    mobileImage?: File | null
}

const BASE = "/platform/cms"

export const cmsApi = {
    getHome: () =>
        api
            .get<ApiResponse<CmsHome>>(`${BASE}/home`)
            .then((res) => res.data.data),

    updateHome: (body: CmsHomeRequest) => {
        const formData = new FormData()
        formData.append("headline", body.headline)
        if (body.headlineAccent) {
            formData.append("headlineAccent", body.headlineAccent)
        }
        if (body.subheadline) {
            formData.append("subheadline", body.subheadline)
        }
        if (body.desktopImage) {
            formData.append("desktopImage", body.desktopImage)
        }
        if (body.mobileImage) {
            formData.append("mobileImage", body.mobileImage)
        }
        return api
            .put<ApiResponse<CmsHome>>(`${BASE}/home`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            })
            .then((res) => res.data.data)
    },

    listFeatures: () =>
        api
            .get<ApiResponse<CmsFeature[]>>(`${BASE}/features`)
            .then((res) => res.data.data),

    createFeature: (body: CmsFeatureRequest) =>
        api
            .post<ApiResponse<CmsFeature>>(`${BASE}/features`, body)
            .then((res) => res.data.data),

    updateFeature: (id: string, body: CmsFeatureRequest) =>
        api
            .put<ApiResponse<CmsFeature>>(`${BASE}/features/${id}`, body)
            .then((res) => res.data.data),

    removeFeature: (id: string) =>
        api.delete(`${BASE}/features/${id}`),

    reorderFeatures: (ids: string[]) =>
        api
            .put<ApiResponse<CmsFeature[]>>(`${BASE}/features/order`, { ids })
            .then((res) => res.data.data),

    listSteps: () =>
        api
            .get<ApiResponse<CmsStep[]>>(`${BASE}/steps`)
            .then((res) => res.data.data),

    createStep: (body: CmsStepRequest) =>
        api
            .post<ApiResponse<CmsStep>>(`${BASE}/steps`, body)
            .then((res) => res.data.data),

    updateStep: (id: string, body: CmsStepRequest) =>
        api
            .put<ApiResponse<CmsStep>>(`${BASE}/steps/${id}`, body)
            .then((res) => res.data.data),

    removeStep: (id: string) => api.delete(`${BASE}/steps/${id}`),

    reorderSteps: (ids: string[]) =>
        api
            .put<ApiResponse<CmsStep[]>>(`${BASE}/steps/order`, { ids })
            .then((res) => res.data.data),

    listFaqs: () =>
        api
            .get<ApiResponse<CmsFaq[]>>(`${BASE}/faqs`)
            .then((res) => res.data.data),

    createFaq: (body: CmsFaqRequest) =>
        api
            .post<ApiResponse<CmsFaq>>(`${BASE}/faqs`, body)
            .then((res) => res.data.data),

    updateFaq: (id: string, body: CmsFaqRequest) =>
        api
            .put<ApiResponse<CmsFaq>>(`${BASE}/faqs/${id}`, body)
            .then((res) => res.data.data),

    removeFaq: (id: string) => api.delete(`${BASE}/faqs/${id}`),

    reorderFaqs: (ids: string[]) =>
        api
            .put<ApiResponse<CmsFaq[]>>(`${BASE}/faqs/order`, { ids })
            .then((res) => res.data.data),

    listPlanItems: (planId: string) =>
        api
            .get<ApiResponse<CmsPlanItem[]>>(`${BASE}/plan-items`, {
                params: { planId },
            })
            .then((res) => res.data.data),

    createPlanItem: (body: CmsPlanItemRequest) =>
        api
            .post<ApiResponse<CmsPlanItem>>(`${BASE}/plan-items`, body)
            .then((res) => res.data.data),

    updatePlanItem: (id: string, body: CmsPlanItemRequest) =>
        api
            .put<ApiResponse<CmsPlanItem>>(`${BASE}/plan-items/${id}`, body)
            .then((res) => res.data.data),

    removePlanItem: (id: string) =>
        api.delete(`${BASE}/plan-items/${id}`),

    reorderPlanItems: (ids: string[]) =>
        api
            .put<ApiResponse<CmsPlanItem[]>>(`${BASE}/plan-items/order`, {
                ids,
            })
            .then((res) => res.data.data),
}
