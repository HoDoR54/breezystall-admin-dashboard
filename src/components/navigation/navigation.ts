import {
    Building2,
    CircleHelp,
    ClipboardList,
    CreditCard,
    History,
    Image,
    KeyRound,
    Layers,
    LayoutDashboard,
    ListChecks,
    Mail,
    Repeat,
    ScrollText,
    ShieldCheck,
    Users,
    Wallet,
    type LucideIcon,
} from "lucide-react"

export interface NavItem {
    title: string
    href?: string
    icon: LucideIcon
    /** Path prefixes that must NOT mark this item active (sibling pages sharing the href prefix). */
    excludePaths?: string[]
    /** Key into the sidebar badge counts; renders a count pill when > 0. */
    badgeKey?: string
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
            {
                title: "Demo Requests",
                href: "/demo-requests",
                icon: ClipboardList,
                badgeKey: "demo_requests_pending",
            },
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
            { title: "Hero", href: "/content/hero", icon: Image },
            {
                title: "Feature Cards",
                href: "/content/features",
                icon: ListChecks,
            },
            {
                title: "How It Works",
                href: "/content/how-it-works",
                icon: Repeat,
            },
            {
                title: "Plan Bullets",
                href: "/content/plan-bullets",
                icon: Layers,
            },
            { title: "FAQs", href: "/content/faqs", icon: CircleHelp },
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
        title: "Settings",
        items: [
            { title: "SMTP", href: "/settings/smtp", icon: Mail },
            {
                title: "Payment Credentials",
                href: "/settings/payment-credentials",
                icon: Wallet,
            },
        ],
    },
]
