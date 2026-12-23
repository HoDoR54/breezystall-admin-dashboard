import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"

import type { BillingFeature } from "../api"
import { useCreateFeature, useUpdateFeature } from "../hooks"

const featureSchema = z.object({
    code: z
        .string()
        .trim()
        .min(1, "Feature code is required")
        .max(100, "Feature code must not exceed 100 characters"),
    name: z
        .string()
        .trim()
        .min(1, "Feature name is required")
        .max(255, "Feature name must not exceed 255 characters"),
    category: z
        .string()
        .trim()
        .max(100, "Category must not exceed 100 characters"),
    description: z.string(),
    active: z.boolean(),
})

type FeatureFormValues = z.infer<typeof featureSchema>

const EMPTY_VALUES: FeatureFormValues = {
    code: "",
    name: "",
    category: "",
    description: "",
    active: true,
}

export function FeatureFormDialog({
    feature,
    open,
    onOpenChange,
}: {
    feature: BillingFeature | null
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const isEdit = feature !== null
    const createFeature = useCreateFeature()
    const updateFeature = useUpdateFeature()
    const pending = createFeature.isPending || updateFeature.isPending

    const {
        register,
        handleSubmit,
        reset,
        setError,
        control,
        formState: { errors, isDirty },
    } = useForm<FeatureFormValues>({
        resolver: zodResolver(featureSchema),
        defaultValues: EMPTY_VALUES,
    })

    useEffect(() => {
        if (open) {
            reset(
                feature
                    ? {
                          code: feature.code,
                          name: feature.name,
                          category: feature.category ?? "",
                          description: feature.description ?? "",
                          active: feature.active,
                      }
                    : EMPTY_VALUES
            )
        }
    }, [open, feature, reset])

    const onSubmit = async (values: FeatureFormValues) => {
        if (isEdit && !isDirty) return
        const body = {
            code: values.code.trim(),
            name: values.name.trim(),
            category: values.category.trim() || null,
            description: values.description.trim() || null,
            active: values.active,
        }

        try {
            if (isEdit && feature) {
                await updateFeature.mutateAsync({ id: feature.id, body })
                toastSuccess("Feature updated")
            } else {
                await createFeature.mutateAsync(body)
                toastSuccess("Feature created")
            }
            onOpenChange(false)
        } catch (error) {
            if (
                error instanceof ApiError &&
                error.errorCode === "VALIDATION_ERROR"
            ) {
                let mapped = false
                for (const field of [
                    "code",
                    "name",
                    "category",
                    "description",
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
                isEdit ? "Failed to update feature." : "Failed to create feature."
            )
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? "Edit feature" : "New feature"}
                    </DialogTitle>
                    <DialogDescription>
                        Features are the building blocks assigned to
                        subscription plans.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col gap-4"
                    noValidate
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="feature-code">Code</Label>
                            <Input
                                id="feature-code"
                                autoComplete="off"
                                placeholder="e.g. ANALYTICS"
                                aria-invalid={!!errors.code}
                                {...register("code")}
                            />
                            {errors.code && (
                                <p className="text-sm text-destructive">
                                    {errors.code.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="feature-name">Name</Label>
                            <Input
                                id="feature-name"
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
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="feature-category">Category</Label>
                        <Input
                            id="feature-category"
                            autoComplete="off"
                            placeholder="Optional grouping"
                            aria-invalid={!!errors.category}
                            {...register("category")}
                        />
                        {errors.category && (
                            <p className="text-sm text-destructive">
                                {errors.category.message}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="feature-description">
                            Description
                        </Label>
                        <Textarea
                            id="feature-description"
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

                    <Controller
                        name="active"
                        control={control}
                        render={({ field }) => (
                            <label className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    checked={field.value}
                                    onCheckedChange={(checked) =>
                                        field.onChange(checked === true)
                                    }
                                />
                                Active — include this feature in the catalog
                            </label>
                        )}
                    />

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={pending}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={pending || (isEdit && !isDirty)}
                        >
                            {pending && <Loader2 className="animate-spin" />}
                            {isEdit ? "Save changes" : "Create feature"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
