import { useState, type ReactNode } from "react"

import { FormDialog } from "@/components/FormDialog"
import { Button } from "@/components/ui/button"

interface ConfirmDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    confirmLabel?: string
    cancelLabel?: string
    variant?: "default" | "destructive"
    loading?: boolean
    onConfirm: () => void | Promise<void>
    children?: ReactNode
}

export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    variant = "default",
    loading = false,
    onConfirm,
    children
}: ConfirmDialogProps) {
    const [pending, setPending] = useState(false)
    const isPending = pending || loading

    async function handleConfirm() {
        setPending(true)
        try {
            await onConfirm()
            onOpenChange(false)
        } catch {
            // keep the dialog open; the caller surfaces the error
        } finally {
            setPending(false)
        }
    }

    return (
        <FormDialog
            open={open}
            onOpenChange={onOpenChange}
            title={title}
            footer={
                <>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isPending}
                    >
                        {cancelLabel}
                    </Button>
                    <Button
                        variant={variant === "destructive" ? "destructive" : "accent"}
                        onClick={handleConfirm}
                        disabled={isPending}
                    >
                        {isPending ? "Please wait…" : confirmLabel}
                    </Button>
                </>
            }
        >
            {children}
        </FormDialog>
    )
}
