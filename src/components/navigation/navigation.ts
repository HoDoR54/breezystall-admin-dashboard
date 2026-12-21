import {
    Building2,
    History,
    KeyRound,
    LayoutDashboard,
    ScrollText,
    Settings,
    ShieldCheck,
    Users,
    type LucideIcon,
} from "lucide-react"

export interface NavChild {
    title: string
    href: string
}

export interface NavItem {
    title: string
    href?: string
    icon: LucideIcon
    children?: NavChild[]
    /** Path prefixes that must NOT mark this item active (sibling pages sharing the href prefix). */
    excludePaths?: string[]
}

export interface NavSection {
    title: string
    items: NavItem[]
}

export const navigation: NavSection[] = [
    {
        title: "Overview",
        items: [{ title: "Dashboard", href: "/", icon: LayoutDashboard }],
    },
    {
        title: "Tenants",
        items: [
            {
                title: "Tenants",
                href: "/tenants",
                icon: Building2,
                excludePaths: ["/tenants/migrations"],
            },
            { title: "Migrations", href: "/tenants/migrations", icon: History },
        ],
    },
    {
        title: "Access Control",
        items: [
            { title: "Users", href: "/users", icon: Users },
            { title: "Roles", href: "/roles", icon: ShieldCheck },
            { title: "Permissions", href: "/permissions", icon: KeyRound },
        ],
    },
        {
        title: "Monitoring",
        items: [
            { title: "Audit Logs", href: "/audit-logs", icon: ScrollText },
        ],
    },
    {
        title: "Platform",
        items: [
            {
                title: "Settings",
                icon: Settings,
                children: [{ title: "SMTP", href: "/settings/smtp" }],
            },
        ],
    },
]
