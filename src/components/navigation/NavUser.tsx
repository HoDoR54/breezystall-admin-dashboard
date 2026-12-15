import { LogOut } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLogout } from "@/features/auth/hooks"
import { useAuthStore } from "@/features/auth/store"

function initialsOf(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

export function NavUser() {
    const user = useAuthStore((s) => s.user)
    const logout = useLogout()

    const name = user
        ? `${user.firstName} ${user.lastName}`.trim()
        : "Account"
    const initials = user ? initialsOf(user.firstName, user.lastName) : "?"

    return (
        <div className="border-t p-2">
            <DropdownMenu>
                <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-lg p-2 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
                    <Avatar>
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                            {user?.role.name ?? user?.email}
                        </p>
                    </div>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                    side="top"
                    align="start"
                    className="w-56"
                >
                    <DropdownMenuGroup>
                        <DropdownMenuLabel className="flex flex-col gap-0.5 py-1.5">
                            <span className="text-sm font-medium text-foreground">
                                {name}
                            </span>
                            <span className="text-xs font-normal">
                                {user?.email}
                            </span>
                        </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        variant="destructive"
                        onClick={() => logout.mutate()}
                    >
                        <LogOut />
                        Sign out
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
