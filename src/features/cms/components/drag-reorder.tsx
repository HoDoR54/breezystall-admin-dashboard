import { Menu } from "lucide-react"

export function DragHandle({
    dragging,
    ...props
}: React.HTMLAttributes<HTMLDivElement> & { dragging?: boolean }) {
    return (
        <div
            {...props}
            className="flex w-7 shrink-0 cursor-grab items-center justify-center self-stretch text-muted-foreground/60 transition-colors hover:text-muted-foreground active:cursor-grabbing"
        >
            <Menu className={`size-4 ${dragging ? "opacity-40" : ""}`} />
        </div>
    )
}
