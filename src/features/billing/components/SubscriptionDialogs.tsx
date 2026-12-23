import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useTenants } from "@/features/tenants/hooks"
import type { Tenant } from "@/features/tenants/api"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"

import type {
    BillingInterval,
    Subscription,
    SubscriptionStatus,
} from "../api"
import {
    useCreateSubscription,
    usePlans,
    useUpdateSubscriptionStatus,
} from "../hooks"
import { subscriptionStatusBadge } from "../columns"

const assignSchema = z.object({
    tenantId: z.string().min(1, "Select a tenant"),
    planId: z.string().min(1, "Select a plan"),
    interval: z.enum(["MONTHLY", "YEARLY"]),
    trialDays: z
        .string()
        .trim()
        .regex(/^\d*$/, "Trial days must be a whole number"),
    notes: z.string(),
})

type AssignFormValues = z.infer<typeof assignSchema>

export function AssignSubscriptionDialog({
    open,
    onOpenChange,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const tenantsQuery = useTenants({ page: 0, size: 100 })
    const plansQuery = usePlans({ page: 0, size: 100 })
    const createSubscription = useCreateSubscription()

    const tenants = useMemo(
        () => tenantsQuery.data?.data ?? [],
        [tenantsQuery.data]
    )
    const plans = useMemo(() => plansQuery.data?.data ?? [], [plansQuery.data])

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors },
    } = useForm<AssignFormValues>({
        resolver: zodResolver(assignSchema),
        defaultValues: {
            tenantId: "",
            planId: "",
            interval: "MONTHLY",
            trialDays: "",
            notes: "",
        },
    })

    useEffect(() => {
        if (open) {
            reset()
        }
    }, [open, reset])

    const onSubmit = async (values: AssignFormValues) => {
        try {
            await createSubscription.mutateAsync({
                tenantId: values.tenantId,
                body: {
                    planId: values.planId,
                    interval: values.interval,
                    trialDays: values.trialDays.trim()
                        ? Number(values.trialDays)
                        : null,
                    notes: values.notes.trim() || null,
                },
            })
            toastSuccess("Subscription assigned")
            onOpenChange(false)
        } catch (error) {
            toastApiError(error, "Failed to assign subscription.")
        }
    }

    const catalogLoading =
        tenantsQuery.isPending || plansQuery.isPending
    const catalogError = tenantsQuery.isError || plansQuery.isError

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Assign plan</DialogTitle>
                    <DialogDescription>
                        Creates a subscription for the tenant. A tenant can
                        hold at most one open subscription.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col gap-4"
                    noValidate
                >
                    <div className="flex flex-col gap-1.5">
                        <Label>Tenant</Label>
                        <Controller
                            name="tenantId"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                    disabled={catalogLoading}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue>
                                            {(value: string) =>
                                                tenants.find(
                                                    (tenant) =>
                                                        tenant.id === value
                                                )?.name ?? "Select tenant"
                                            }
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {tenants.map((tenant: Tenant) => (
                                            <SelectItem
                                                key={tenant.id}
                                                value={tenant.id}
                                            >
                                                {tenant.name} (
                                                {tenant.slug})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        {errors.tenantId && (
                            <p className="text-sm text-destructive">
                                {errors.tenantId.message}
                            </p>
                        )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label>Plan</Label>
                            <Controller
                                name="planId"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                        disabled={catalogLoading}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue>
                                                {(value: string) =>
                                                    plans.find(
                                                        (plan) =>
                                                            plan.id === value
                                                    )?.name ??
                                                    "Select plan"
                                                }
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {plans
                                                .filter((plan) => plan.active)
                                                .map((plan) => (
                                                    <SelectItem
                                                        key={plan.id}
                                                        value={plan.id}
                                                    >
                                                        {plan.name}
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.planId && (
                                <p className="text-sm text-destructive">
                                    {errors.planId.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label>Interval</Label>
                            <Controller
                                name="interval"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={(value) =>
                                            field.onChange(value)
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
                                )}
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="sub-trial-days">
                                Trial days
                            </Label>
                            <Input
                                id="sub-trial-days"
                                type="number"
                                min={0}
                                inputMode="numeric"
                                placeholder="Plan default"
                                aria-invalid={!!errors.trialDays}
                                {...register("trialDays")}
                            />
                            {errors.trialDays && (
                                <p className="text-sm text-destructive">
                                    {errors.trialDays.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="sub-notes">Notes</Label>
                        <Textarea
                            id="sub-notes"
                            rows={2}
                            placeholder="Internal notes (optional)"
                            {...register("notes")}
                        />
                    </div>

                    {catalogError && (
                        <p role="alert" className="text-sm text-destructive">
                            {tenantsQuery.error instanceof ApiError
                                ? tenantsQuery.error.message
                                : plansQuery.error instanceof ApiError
                                  ? plansQuery.error.message
                                  : "Failed to load tenants or plans."}
                        </p>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={createSubscription.isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={
                                createSubscription.isPending || catalogError
                            }
                        >
                            {createSubscription.isPending && (
                                <Loader2 className="animate-spin" />
                            )}
                            Assign plan
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

const STATUS_OPTIONS: SubscriptionStatus[] = [
    "PENDING",
    "TRIALING",
    "ACTIVE",
    "PAST_DUE",
    "CANCELED",
    "EXPIRED",
]

export function SubscriptionStatusDialog({
    subscription,
    onClose,
}: {
    subscription: Subscription | null
    onClose: () => void
}) {
    const [status, setStatus] = useState<SubscriptionStatus>(
        () => subscription?.status ?? "ACTIVE"
    )
    const updateStatus = useUpdateSubscriptionStatus()

    const onSubmit = async () => {
        if (!subscription || status === subscription.status) return
        try {
            await updateStatus.mutateAsync({
                id: subscription.id,
                body: { status },
            })
            toastSuccess("Subscription status updated")
            onClose()
        } catch (error) {
            toastApiError(error, "Failed to update status.")
        }
    }

    return (
        <Dialog
            open={subscription !== null}
            onOpenChange={(open) => {
                if (!open) onClose()
            }}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Update status</DialogTitle>
                    <DialogDescription>
                        {subscription && (
                            <>
                                {subscription.tenantName} ·{" "}
                                {subscription.planName} — currently{" "}
                                {subscriptionStatusBadge(subscription.status)}
                            </>
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-1.5">
                    <Label>Status</Label>
                    <Select
                        value={status}
                        onValueChange={(value) =>
                            setStatus(value as SubscriptionStatus)
                        }
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue>
                                {(value: SubscriptionStatus) =>
                                    value === "PAST_DUE"
                                        ? "Past due"
                                        : value.charAt(0) +
                                          value.slice(1).toLowerCase()
                                }
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {STATUS_OPTIONS.map((option) => (
                                <SelectItem key={option} value={option}>
                                    {option === "PAST_DUE"
                                        ? "Past due"
                                        : option.charAt(0) +
                                          option.slice(1).toLowerCase()}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={updateStatus.isPending}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onSubmit}
                        disabled={
                            updateStatus.isPending ||
                            status === subscription?.status
                        }
                    >
                        {updateStatus.isPending && (
                            <Loader2 className="animate-spin" />
                        )}
                        Update status
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

const dateTimeFormatter = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
})

function Field({
    label,
    children,
}: {
    label: string
    children: ReactNode
}) {
    return (
        <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="text-sm">{children}</span>
        </div>
    )
}

function formatDate(value: string | null): string {
    return value ? dateTimeFormatter.format(new Date(value)) : "—"
}

export function SubscriptionDetailDialog({
    subscription,
    onClose,
}: {
    subscription: Subscription | null
    onClose: () => void
}) {
    return (
        <Dialog
            open={subscription !== null}
            onOpenChange={(open) => {
                if (!open) onClose()
            }}
        >
            <DialogContent className="sm:max-w-2xl">
                {subscription && (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                {subscription.tenantName}
                                {subscriptionStatusBadge(subscription.status)}
                            </DialogTitle>
                            <DialogDescription>
                                {subscription.tenantSlug} ·{" "}
                                {subscription.planName} (
                                {subscription.planSlug}) ·{" "}
                                {subscription.interval === "MONTHLY"
                                    ? "Monthly"
                                    : "Yearly"}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <Field label="Amount">
                                {subscription.amount.toLocaleString("en-US")}{" "}
                                {subscription.currency}
                            </Field>
                            <Field label="Trial ends">
                                {formatDate(subscription.trialEndsAt)}
                            </Field>
                            <Field label="Period start">
                                {formatDate(subscription.currentPeriodStart)}
                            </Field>
                            <Field label="Period end">
                                {formatDate(subscription.currentPeriodEnd)}
                            </Field>
                            <Field label="Started">
                                {formatDate(subscription.startedAt)}
                            </Field>
                            <Field label="Ended">
                                {formatDate(subscription.endedAt)}
                            </Field>
                            <Field label="Cancel at period end">
                                {subscription.cancelAtPeriodEnd ? "Yes" : "No"}
                            </Field>
                            <Field label="Created">
                                {formatDate(subscription.createdAt)}
                            </Field>
                            <Field label="Updated">
                                {formatDate(subscription.updatedAt)}
                            </Field>
                        </div>

                        {subscription.notes && (
                            <div className="flex flex-col gap-1">
                                <span className="text-xs text-muted-foreground">
                                    Notes
                                </span>
                                <p className="text-sm whitespace-pre-wrap">
                                    {subscription.notes}
                                </p>
                            </div>
                        )}
                    </>
                )}
            </DialogContent>
        </Dialog>
    )
}
