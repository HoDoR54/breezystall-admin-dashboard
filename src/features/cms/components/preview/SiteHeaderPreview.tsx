import logo from "@/assets/images/logo.png"

const navLinks = [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
]

const linkClass =
    "text-sm text-muted transition-colors hover:text-brand-400"

// Static port of breezystall-landing src/components/landing/site-header.tsx.
// `fixed` becomes `sticky` so it stays pinned while a scrollable preview
// scrolls, and scroll/IntersectionObserver effects are dropped. `scrolled`
// picks the blurred-bar style used once the page is scrolled.
export function SiteHeaderPreview({ scrolled }: { scrolled?: boolean }) {
    return (
        <header
            className={`sticky top-0 z-50 transition-colors duration-300 ${
                scrolled
                    ? "border-b border-line bg-background/75 backdrop-blur-md"
                    : "border-b border-transparent bg-transparent"
            }`}
        >
            <div className="flex h-16 w-full items-center justify-between px-6 sm:px-12 lg:px-20">
                <div className="flex items-center gap-10">
                    <a href="#" className="flex items-center gap-2.5">
                        <img
                            src={logo}
                            alt="BreezyStall logo"
                            className="h-7 w-7 object-contain"
                        />
                        <span className="font-serif text-xl tracking-wide">
                            BreezyStall
                        </span>
                    </a>

                    <nav className="hidden items-center gap-8 md:flex">
                        {navLinks.map((link) => (
                            <a key={link.href} href={link.href} className={linkClass}>
                                {link.label}
                            </a>
                        ))}
                    </nav>
                </div>

                <div className="hidden items-center gap-8 md:flex">
                    <a href="#demo" className={linkClass}>
                        Contact
                    </a>
                    <a href="#" className={linkClass}>
                        Login
                    </a>
                </div>
            </div>
        </header>
    )
}
