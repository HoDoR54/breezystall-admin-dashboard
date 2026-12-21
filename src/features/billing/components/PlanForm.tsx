import { zodResolver } from "@hookform/resolvers/zod"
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
    sortOrder: digits("Sort order"),
    active: z.boolean(),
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

    const {
        register,
        handleSubmit,
        reset,
        setError,
        control,
        formState: { errors },
    } = useForm<PlanFormValues>({
        resolver: zodResolver(planSchema),
        defaultValues: {
            name: "",
            slug: "",
            description: "",
            trialDays: "",
            sortOrder: "0",
            active: true,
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
                sortOrder: String(plan.sortOrder),
                active: plan.active,
                prices: plan.prices.map((price) => ({
                    interval: price.interval,
                    amount: String(price.amount),
                    currency: price.currency,
                    active: price.active,
                })),
            })
        }
    }, [plan, reset])

    const onSubmit = async (values: PlanFormValues) => {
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
            active: values.active,
            sortOrder: values.sortOrder.trim()
                ? Number(values.sortOrder)
                : 0,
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
            if (isEdit && plan) {
                await updatePlan.mutateAsync({ id: plan.id, body })
                toastSuccess("Plan updated")
            } else {
                await createPlan.mutateAsync(body)
                toastSuccess("Plan created")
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
                    "sortOrder",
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

                    <div className="grid gap-4 sm:grid-cols-3">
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

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="plan-sort-order">
                                Sort order
                            </Label>
                            <Input
                                id="plan-sort-order"
                                type="number"
                                min={0}
                                inputMode="numeric"
                                aria-invalid={!!errors.sortOrder}
                                {...register("sortOrder")}
                            />
                            {errors.sortOrder && (
                                <p className="text-sm text-destructive">
                                    {errors.sortOrder.message}
                                </p>
                            )}
                        </div>

                        <Controller
                            name="active"
                            control={control}
                            render={({ field }) => (
                                <label className="flex items-center gap-2 pt-7 text-sm">
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={(checked) =>
                                            field.onChange(checked === true)
                                        }
                                    />
                                    Active — available for subscription
                                </label>
                            )}
                        />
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
                        leave empty for unlimited.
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
                                                                event.target
                                                                    .value,
                                                        })
                                                    )
                                                }
                                            />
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
                <Button type="submit" disabled={pending}>
                    {pending && <Loader2 className="animate-spin" />}
                    {isEdit ? "Save changes" : "Create plan"}
                </Button>
            </div>
        </form>
    )
}
