import type { ReactNode } from "react"

import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface FormDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: ReactNode
    /** Body content — typically a `<form>` element. */
    children: ReactNode
    /** Action buttons, rendered right-aligned in the footer. */
    footer?: ReactNode
    /** Extra classes merged onto the dialog content (e.g. width overrides). */
    className?: string
}

export function FormDialog({
    open,
    onOpenChange,
    title,
    children,
    footer,
    className
}: FormDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={cn("sm:max-w-lg", className)}>
                <DialogHeader>
                    <DialogTitle className="text-center mb-4 text-gray-300">{title}</DialogTitle>
                </DialogHeader>
                {children}
                {footer && <DialogFooter>{footer}</DialogFooter>}
            </DialogContent>
        </Dialog>
    )
}
