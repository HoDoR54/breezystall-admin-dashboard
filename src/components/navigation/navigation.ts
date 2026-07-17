import {
    Boxes,
    LayoutDashboard,
    Package,
    Truck,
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
}

export interface NavSection {
    title: string
    items: NavItem[]
}

export const navigation: NavSection[] = [
    {
        title: "Overview",
        items: [
            { title: "Dashboard", href: "/", icon: LayoutDashboard },
            { title: "Products", href: "/products", icon: Package },
        ],
    },
    {
        title: "Stock",
        items: [
            {
                title: "Inventory",
                icon: Boxes,
                children: [
                    { title: "Stock Levels", href: "/inventory/stock" },
                    { title: "Adjustments", href: "/inventory/adjustments" },
                    { title: "Transfers", href: "/inventory/transfers" },
                ],
            },
        ],
    },
    {
        title: "Partners",
        items: [
            { title: "Suppliers", href: "/suppliers", icon: Truck },
        ],
    },
]