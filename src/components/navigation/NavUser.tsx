import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export function NavUser() {
    return (
        <div className="flex items-center gap-3 border-t p-4">
            <Avatar>
                <AvatarFallback>HT</AvatarFallback>
            </Avatar>

            <div>
                <p className="text-sm font-medium">
                    Hpone Tauk Nyi
                </p>

                <p className="text-xs text-muted-foreground">
                    Administrator
                </p>
            </div>
        </div>
    )
}