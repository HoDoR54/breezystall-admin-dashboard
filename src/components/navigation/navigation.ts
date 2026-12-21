import {
    Building2,
    CircleHelp,
    CreditCard,
    History,
    Image,
    Info,
    KeyRound,
    Layers,
    LayoutDashboard,
    ListChecks,
    Megaphone,
    Repeat,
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
        title: "Billing",
        items: [
            { title: "Payments", href: "/payments", icon: CreditCard },
            { title: "Subscriptions", href: "/subscriptions", icon: Repeat },
            { title: "Features", href: "/features", icon: ListChecks },
            { title: "Plans", href: "/plans", icon: Layers },
        ],
    },
    {
        title: "Content Management",
        items: [
            { title: "Banners", href: "/banners", icon: Image },
            { title: "About Us", href: "/about-us", icon: Info },
            { title: "FAQs", href: "/faqs", icon: CircleHelp },
            { title: "Announcements", href: "/announcements", icon: Megaphone },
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
                children: [
                    { title: "SMTP", href: "/settings/smtp" },
                    { title: "Payment Credentials", href: "/settings/payment-credentials" },
                ],
            },
        ],
    },
]
