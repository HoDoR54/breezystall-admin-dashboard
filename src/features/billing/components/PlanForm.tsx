import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { Loader2, Plus, Trash2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess, toastWarning } from "@/lib/toast"

import type { BillingInterval, Plan, PlanRequest } from "../api"
import { useCreatePlan, useFeatures, useUpdatePlan } from "../hooks"
import { cmsApi } from "../../cms/api"
import { useCmsPlanItems } from "../../cms/hooks"

const digits = (label: string) =>
    z
        .string()
        .trim()
        .regex(/^\d*$/, `${label} must be a whole number`)

const priceSchema = z.object({
    interval: z.enum(["MONTHLY", "YEARLY"]),
    amount: z
        .string()
        .trim()
        .regex(/^\d+$/, "Enter a whole amount"),
    currency: z
        .string()
        .trim()
        .regex(/^[A-Za-z]{3}$/, "Currency must be a 3-letter code"),
    active: z.boolean(),
})

const planSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Plan name is required")
        .max(255, "Plan name must not exceed 255 characters"),
    slug: z.string().trim().max(100, "Slug must not exceed 100 characters"),
    description: z.string(),
    trialDays: digits("Trial days"),
    isRecommended: z.boolean(),
    prices: z
        .array(priceSchema)
        .min(1, "At least one price is required")
        .max(4, "At most 4 prices per plan"),
})

type PlanFormValues = z.infer<typeof planSchema>

const EMPTY_PRICE = {
    interval: "MONTHLY" as BillingInterval,
    amount: "",
    currency: "MMK",
    active: true,
}

function limitsFromPlan(plan: Plan | undefined): Record<string, string> {
    const limits: Record<string, string> = {}
    for (const feature of plan?.features ?? []) {
        if (feature.limitValue != null) {
            limits[feature.featureId] = String(feature.limitValue)
        } else {
            limits[feature.featureId] = ""
        }
    }
    return limits
}

export function PlanForm({ plan }: { plan?: Plan }) {
    const navigate = useNavigate()
    const isEdit = plan !== undefined
    const createPlan = useCreatePlan()
    const updatePlan = useUpdatePlan()
    const pending = createPlan.isPending || updatePlan.isPending
    const featuresQuery = useFeatures({ page: 0, size: 100 })
    const catalogFeatures = useMemo(
        () => featuresQuery.data?.data ?? [],
        [featuresQuery.data]
    )

    const [limits, setLimits] = useState<Record<string, string>>(() =>
        limitsFromPlan(plan)
    )
    const [labels, setLabels] = useState<Record<string, string>>({})
    const planItemsQuery = useCmsPlanItems(plan?.id)
    const queryClient = useQueryClient()

    const {
        register,
        handleSubmit,
        reset,
        setError,
        control,
        formState: { errors, isDirty },
    } = useForm<PlanFormValues>({
        resolver: zodResolver(planSchema),
        defaultValues: {
            name: "",
            slug: "",
            description: "",
            trialDays: "",
            isRecommended: false,
            prices: [EMPTY_PRICE],
        },
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: "prices",
    })

    useEffect(() => {
        if (plan) {
            reset({
                name: plan.name,
                slug: plan.slug,
                description: plan.description ?? "",
                trialDays: plan.trialDays != null ? String(plan.trialDays) : "",
                isRecommended: plan.isRecommended,
                prices: plan.prices.map((price) => ({
                    interval: price.interval,
                    amount: String(price.amount),
                    currency: price.currency,
                    active: price.active,
                })),
            })
        }
    }, [plan, reset])

    // User edits live in `labels`; untouched fields fall back to the saved
    // cms_plan_items labels so the inputs show current website bullets.
    const cmsLabels = useMemo(() => {
        const map: Record<string, string> = {}
        for (const item of planItemsQuery.data ?? []) {
            map[item.featureId] = item.label ?? ""
        }
        return map
    }, [planItemsQuery.data])
    const labelFor = (featureId: string) =>
        labels[featureId] ?? cmsLabels[featureId] ?? ""

    const initialLimits = useMemo(() => limitsFromPlan(plan), [plan])
    const limitsDirty = useMemo(() => {
        const currentKeys = Object.keys(limits).sort()
        const initialKeys = Object.keys(initialLimits).sort()
        return (
            currentKeys.length !== initialKeys.length ||
            currentKeys.some((key) => limits[key] !== initialLimits[key])
        )
    }, [limits, initialLimits])
    const labelsDirty = Object.entries(labels).some(
        ([featureId, value]) =>
            value.trim() !== (cmsLabels[featureId] ?? "")
    )
    const hasChanges = isDirty || limitsDirty || labelsDirty

    const syncWebsiteItems = async (planId: string) => {
        // Website bullets follow the features included in this form: a
        // non-empty label creates/updates a cms_plan_items row, an empty one
        // removes it. Ordering follows the catalog order.
        const catalogOrder = catalogFeatures.map((feature) => feature.id)
        const desired = catalogOrder
            .filter((featureId) => featureId in limits)
            .map((featureId) => ({
                featureId,
                label: labelFor(featureId).trim(),
            }))
            .filter((entry) => entry.label !== "")
            .map((entry, index) => ({ ...entry, sortOrder: index }))

        const existing = await cmsApi.listPlanItems(planId)
        const desiredFeatureIds = new Set(
            desired.map((entry) => entry.featureId)
        )

        await Promise.all([
            ...existing
                .filter((item) => !desiredFeatureIds.has(item.featureId))
                .map((item) => cmsApi.removePlanItem(item.id)),
            ...desired.map((entry) => {
                const current = existing.find(
                    (item) => item.featureId === entry.featureId
                )
                if (!current) {
                    return cmsApi.createPlanItem({
                        planId,
                        featureId: entry.featureId,
                        label: entry.label,
                        sortOrder: entry.sortOrder,
                        visible: true,
                    })
                }
                if (
                    current.label !== entry.label ||
                    current.sortOrder !== entry.sortOrder
                ) {
                    return cmsApi.updatePlanItem(current.id, {
                        planId,
                        featureId: entry.featureId,
                        label: entry.label,
                        sortOrder: entry.sortOrder,
                        visible: current.visible,
                    })
                }
                return Promise.resolve()
            }),
        ])

        queryClient.invalidateQueries({
            queryKey: ["cms", "plan-items", planId],
        })
    }

    const onSubmit = async (values: PlanFormValues) => {
        if (isEdit && !hasChanges) return
        const featureIds = Object.keys(limits)
        for (const featureId of featureIds) {
            const raw = limits[featureId]
            if (raw !== "" && !/^\d+$/.test(raw.trim())) {
                toastWarning(
                    "Feature limits must be whole numbers — fix or clear them."
                )
                return
            }
        }

        const body: PlanRequest = {
            name: values.name.trim(),
            slug: isEdit ? undefined : values.slug.trim() || null,
            description: values.description.trim() || null,
            trialDays: values.trialDays.trim()
                ? Number(values.trialDays)
                : null,
            isRecommended: values.isRecommended,
            prices: values.prices.map((price) => ({
                interval: price.interval,
                amount: Number(price.amount),
                currency: price.currency.trim().toUpperCase(),
                active: price.active,
            })),
            features: featureIds.map((featureId) => ({
                featureId,
                limitValue:
                    limits[featureId].trim() === ""
                        ? null
                        : Number(limits[featureId]),
            })),
        }

        try {
            let savedPlanId: string
            if (isEdit && plan) {
                const saved = await updatePlan.mutateAsync({
                    id: plan.id,
                    body,
                })
                savedPlanId = saved.id
                toastSuccess("Plan updated")
            } else {
                const saved = await createPlan.mutateAsync(body)
                savedPlanId = saved.id
                toastSuccess("Plan created")
            }

            try {
                await syncWebsiteItems(savedPlanId)
            } catch {
                toastWarning(
                    "Plan saved, but website bullets failed to sync — check Content Management → Plan Bullets."
                )
            }
            navigate("/plans")
        } catch (error) {
            if (
                error instanceof ApiError &&
                error.errorCode === "VALIDATION_ERROR"
            ) {
                let mapped = false
                for (const field of [
                    "name",
                    "slug",
                    "description",
                    "trialDays",
                ] as const) {
                    const message = error.validationErrors?.[field]
                    if (message) {
                        setError(field, { message })
                        mapped = true
                    }
                }
                if (mapped) return
            }
            toastApiError(
                error,
                isEdit ? "Failed to update plan." : "Failed to create plan."
            )
        }
    }

    const toggleFeature = (featureId: string, checked: boolean) => {
        setLimits((current) => {
            const next = { ...current }
            if (checked) {
                next[featureId] = ""
            } else {
                delete next[featureId]
            }
            return next
        })
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
        >
            <Card>
                <CardHeader>
                    <CardTitle>Plan details</CardTitle>
                    <CardDescription>
                        The slug identifies the plan and is generated from the
                        name when left empty.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="plan-name">Name</Label>
                            <Input
                                id="plan-name"
                                autoComplete="off"
                                aria-invalid={!!errors.name}
                                {...register("name")}
                            />
                            {errors.name && (
                                <p className="text-sm text-destructive">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="plan-slug">Slug</Label>
                            <Input
                                id="plan-slug"
                                autoComplete="off"
                                placeholder="auto-generated"
                                disabled={isEdit}
                                aria-invalid={!!errors.slug}
                                {...register("slug")}
                            />
                            {errors.slug && (
                                <p className="text-sm text-destructive">
                                    {errors.slug.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="plan-description">Description</Label>
                        <Textarea
                            id="plan-description"
                            rows={3}
                            aria-invalid={!!errors.description}
                            {...register("description")}
                        />
                        {errors.description && (
                            <p className="text-sm text-destructive">
                                {errors.description.message}
                            </p>
                        )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="plan-trial-days">
                                Trial days
                            </Label>
                            <Input
                                id="plan-trial-days"
                                type="number"
                                min={0}
                                inputMode="numeric"
                                placeholder="No trial"
                                aria-invalid={!!errors.trialDays}
                                {...register("trialDays")}
                            />
                            {errors.trialDays && (
                                <p className="text-sm text-destructive">
                                    {errors.trialDays.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2 pt-7">
                            <Controller
                                name="isRecommended"
                                control={control}
                                render={({ field }) => (
                                    <label className="flex items-center gap-2 text-sm">
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={(checked) =>
                                                field.onChange(checked === true)
                                            }
                                        />
                                        Recommended — highlighted on the
                                        website (only one plan)
                                    </label>
                                )}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="border-b">
                    <CardTitle>Prices</CardTitle>
                    <CardDescription>
                        Amounts are whole units in the plan's currency (MMK).
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 pt-4">
                    {fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="grid items-end gap-3 rounded-lg border p-3 sm:grid-cols-[160px_1fr_110px_auto_auto]"
                        >
                            <Controller
                                name={`prices.${index}.interval`}
                                control={control}
                                render={({ field: intervalField }) => (
                                    <div className="flex flex-col gap-1.5">
                                        <Label>Interval</Label>
                                        <Select
                                            value={intervalField.value}
                                            onValueChange={(value) =>
                                                intervalField.onChange(value)
                                            }
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue>
                                                    {(value: BillingInterval) =>
                                                        value === "MONTHLY"
                                                            ? "Monthly"
                                                            : "Yearly"
                                                    }
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="MONTHLY">
                                                    Monthly
                                                </SelectItem>
                                                <SelectItem value="YEARLY">
                                                    Yearly
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}
                            />

                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor={`price-amount-${index}`}>
                                    Amount
                                </Label>
                                <Input
                                    id={`price-amount-${index}`}
                                    type="number"
                                    min={0}
                                    inputMode="numeric"
                                    placeholder="e.g. 29900"
                                    aria-invalid={!!errors.prices?.[index]?.amount}
                                    {...register(`prices.${index}.amount`)}
                                />
                                {errors.prices?.[index]?.amount && (
                                    <p className="text-sm text-destructive">
                                        {errors.prices[index].amount.message}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor={`price-currency-${index}`}>
                                    Currency
                                </Label>
                                <Input
                                    id={`price-currency-${index}`}
                                    autoComplete="off"
                                    maxLength={3}
                                    aria-invalid={
                                        !!errors.prices?.[index]?.currency
                                    }
                                    {...register(`prices.${index}.currency`)}
                                />
                                {errors.prices?.[index]?.currency && (
                                    <p className="text-sm text-destructive">
                                        {
                                            errors.prices[index].currency
                                                .message
                                        }
                                    </p>
                                )}
                            </div>

                            <Controller
                                name={`prices.${index}.active`}
                                control={control}
                                render={({ field: activeField }) => (
                                    <label className="flex items-center gap-2 pb-2 text-sm">
                                        <Checkbox
                                            checked={activeField.value}
                                            onCheckedChange={(checked) =>
                                                activeField.onChange(
                                                    checked === true
                                                )
                                            }
                                        />
                                        Active
                                    </label>
                                )}
                            />

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Remove price"
                                className="text-destructive hover:bg-destructive/10"
                                disabled={fields.length <= 1}
                                onClick={() => remove(index)}
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </div>
                    ))}

                    {errors.prices?.root?.message && (
                        <p className="text-sm text-destructive">
                            {errors.prices.root.message}
                        </p>
                    )}
                    {errors.prices?.message && (
                        <p className="text-sm text-destructive">
                            {errors.prices.message}
                        </p>
                    )}

                    <div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={fields.length >= 4}
                            onClick={() => append({ ...EMPTY_PRICE })}
                        >
                            <Plus />
                            Add price
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="border-b">
                    <CardTitle>Included features</CardTitle>
                    <CardDescription>
                        Check a feature to include it. Optionally set a limit —
                        leave empty for unlimited. A website label adds a
                        public-facing bullet to the pricing card; leave empty
                        to hide it.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col p-0">
                    {featuresQuery.isPending &&
                        Array.from({ length: 4 }).map((_, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-3 border-t px-4 py-3 first:border-t-0"
                            >
                                <Skeleton className="size-4" />
                                <Skeleton className="h-4 w-40" />
                                <Skeleton className="ml-auto h-4 w-24" />
                            </div>
                        ))}

                    {featuresQuery.isError && (
                        <p
                            role="alert"
                            className="px-4 py-3 text-sm text-destructive"
                        >
                            {featuresQuery.error instanceof ApiError
                                ? featuresQuery.error.message
                                : "Failed to load features."}
                        </p>
                    )}

                    {!featuresQuery.isPending &&
                        !featuresQuery.isError &&
                        catalogFeatures.map((feature) => {
                            const checked = feature.id in limits
                            return (
                                <div
                                    key={feature.id}
                                    className="flex flex-wrap items-center gap-3 border-t px-4 py-3 first:border-t-0"
                                >
                                    <label className="flex min-w-48 flex-1 items-center gap-2.5 text-sm font-medium">
                                        <Checkbox
                                            checked={checked}
                                            onCheckedChange={(value) =>
                                                toggleFeature(
                                                    feature.id,
                                                    value === true
                                                )
                                            }
                                        />
                                        <span className="break-all">
                                            {feature.name}
                                        </span>
                                        <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                                            {feature.code}
                                        </code>
                                    </label>
                                    {checked && (
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                            <div className="flex items-center gap-2">
                                                <Label
                                                    htmlFor={`limit-${feature.id}`}
                                                    className="text-xs text-muted-foreground"
                                                >
                                                    Limit
                                                </Label>
                                                <Input
                                                    id={`limit-${feature.id}`}
                                                    type="number"
                                                    min={0}
                                                    inputMode="numeric"
                                                    placeholder="Unlimited"
                                                    className="h-8 w-28"
                                                    value={limits[feature.id]}
                                                    onChange={(event) =>
                                                        setLimits(
                                                            (current) => ({
                                                                ...current,
                                                                [feature.id]:
                                                                    event
                                                                        .target
                                                                        .value,
                                                            })
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="flex min-w-56 flex-1 items-center gap-2">
                                                <Label
                                                    htmlFor={`label-${feature.id}`}
                                                    className="text-xs whitespace-nowrap text-muted-foreground"
                                                >
                                                    Website label
                                                </Label>
                                                <Input
                                                    id={`label-${feature.id}`}
                                                    autoComplete="off"
                                                    placeholder="e.g. 1 chat channel"
                                                    className="h-8"
                                                    value={labelFor(
                                                        feature.id
                                                    )}
                                                    onChange={(event) =>
                                                        setLabels(
                                                            (current) => ({
                                                                ...current,
                                                                [feature.id]:
                                                                    event
                                                                        .target
                                                                        .value,
                                                            })
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    {!featuresQuery.isPending &&
                        !featuresQuery.isError &&
                        catalogFeatures.length === 0 && (
                            <p className="px-4 py-3 text-sm text-muted-foreground">
                                No features in the catalog yet — create them on
                                the Features page first.
                            </p>
                        )}
                </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
                <Button
                    type="button"
                    variant="outline"
                    render={<Link to="/plans" />}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={pending || (isEdit && !hasChanges)}
                >
                    {pending && <Loader2 className="animate-spin" />}
                    {isEdit ? "Save changes" : "Create plan"}
                </Button>
            </div>
        </form>
    )
}
