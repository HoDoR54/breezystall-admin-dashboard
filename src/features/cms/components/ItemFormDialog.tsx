import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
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
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/types"
import { toastApiError } from "@/lib/toast"

export interface ItemFormValues {
    heading: string
    body: string
}

export interface OrderedEntry {
    id: string
    heading: string
    body: string | null
    sortOrder: number
}

const itemSchema = (headingLabel: string) =>
    z.object({
        heading: z
            .string()
            .trim()
            .min(1, `${headingLabel} is required`)
            .max(255, `${headingLabel} must not exceed 255 characters`),
        body: z.string(),
    })

export function ItemFormDialog({
    item,
    open,
    onOpenChange,
    headingLabel,
    bodyLabel,
    onSubmit,
}: {
    item: OrderedEntry | null
    open: boolean
    onOpenChange: (open: boolean) => void
    headingLabel: string
    bodyLabel: string
    onSubmit: (values: ItemFormValues) => Promise<void>
}) {
    const isEdit = item !== null
    const schema = itemSchema(headingLabel)

    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isDirty, isSubmitting },
    } = useForm<ItemFormValues>({
        resolver: zodResolver(schema),
        defaultValues: { heading: "", body: "" },
    })

    useEffect(() => {
        if (open) {
            reset(
                item
                    ? { heading: item.heading, body: item.body ?? "" }
                    : { heading: "", body: "" }
            )
        }
    }, [open, item, reset])

    const submit = async (values: ItemFormValues) => {
        if (isEdit && !isDirty) return
        try {
            await onSubmit({
                heading: values.heading.trim(),
                body: values.body.trim(),
            })
            onOpenChange(false)
        } catch (error) {
            if (
                error instanceof ApiError &&
                error.errorCode === "VALIDATION_ERROR"
            ) {
                let mapped = false
                for (const field of ["title", "description", "question", "answer"] as const) {
                    const message = error.validationErrors?.[field]
                    if (message) {
                        setError(
                            field === "title" || field === "question"
                                ? "heading"
                                : "body",
                            { message }
                        )
                        mapped = true
                    }
                }
                if (mapped) return
            }
            toastApiError(
                error,
                isEdit ? "Failed to update item." : "Failed to create item."
            )
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? `Edit ${headingLabel.toLowerCase()}` : "New item"}
                    </DialogTitle>
                    <DialogDescription>
                        Shown on the public landing page in the order below.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit(submit)}
                    className="flex flex-col gap-4"
                    noValidate
                >
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="item-heading">{headingLabel}</Label>
                        <Input
                            id="item-heading"
                            autoComplete="off"
                            aria-invalid={!!errors.heading}
                            {...register("heading")}
                        />
                        {errors.heading && (
                            <p className="text-sm text-destructive">
                                {errors.heading.message}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="item-body">{bodyLabel}</Label>
                        <Textarea
                            id="item-body"
                            rows={4}
                            aria-invalid={!!errors.body}
                            {...register("body")}
                        />
                        {errors.body && (
                            <p className="text-sm text-destructive">
                                {errors.body.message}
                            </p>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting || (isEdit && !isDirty)}
                        >
                            {isSubmitting && (
                                <Loader2 className="animate-spin" />
                            )}
                            {isEdit ? "Save changes" : "Create"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
