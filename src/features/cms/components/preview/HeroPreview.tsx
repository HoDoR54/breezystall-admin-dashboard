import { LandingPagePreview } from "./LandingPagePreview"

// Same fallbacks the landing page uses when CMS fields are empty.
const DEFAULT_HEADLINE = "Chat orders,"
const DEFAULT_ACCENT = "ready to confirm."
const DEFAULT_SUBHEADLINE =
    "BreezyStall reads your shop's chats in Burmese or mixed Burmese-English, drafts the order, and updates stock when staff confirm."

// Port of breezystall-landing src/components/landing/hero.tsx + hero-visual.tsx.
// Framer-motion reveals and scroll parallax are dropped; markup and classes
// are kept identical so the preview matches the real page.
export function HeroPreview({
    headline,
    headlineAccent,
    subheadline,
    desktopImageUrl,
    mobileImageUrl,
    className,
}: {
    headline: string
    headlineAccent: string | null
    subheadline: string | null
    desktopImageUrl: string | null
    mobileImageUrl: string | null
    className?: string
}) {
    return (
        <LandingPagePreview className={className} headerScrolled={false}>
            <section className="flex min-h-[810px] items-center pt-16">
                <div className="grid w-full gap-16 px-6 py-24 sm:px-12 sm:py-32 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-24 lg:px-20">
                    <div>
                        <h1 className="font-serif text-5xl uppercase leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
                            {headline || DEFAULT_HEADLINE}
                            <br />
                            <em className="italic text-accent-300">
                                {headlineAccent || DEFAULT_ACCENT}
                            </em>
                        </h1>
                        <p className="mt-8 max-w-lg text-lg leading-8 text-muted">
                            {subheadline || DEFAULT_SUBHEADLINE}
                        </p>
                        <div className="mt-10 flex flex-wrap gap-3">
                            <a
                                href="#demo"
                                className="rounded-md bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition-colors hover:bg-foreground/90"
                            >
                                Request a demo
                            </a>
                            <a
                                href="#features"
                                className="rounded-md border border-line bg-panel px-7 py-3.5 text-sm font-semibold text-foreground transition-colors hover:border-brand-500/60 hover:text-brand-400"
                            >
                                See features
                            </a>
                        </div>
                    </div>

                    <div className="relative mt-10 pb-16 sm:mt-0 sm:pb-20">
                        {desktopImageUrl && (
                            <img
                                src={desktopImageUrl}
                                alt="BreezyStall dashboard on desktop"
                                className="w-full rounded-2xl border-2 border-white/20"
                            />
                        )}
                        {mobileImageUrl && (
                            <div className="absolute bottom-20 right-2 w-20 sm:bottom-24 sm:right-6 sm:w-32 lg:w-40">
                                <div className="hero-float">
                                    <img
                                        src={mobileImageUrl}
                                        alt="BreezyStall app on a phone"
                                        className="aspect-[9/20] w-full rounded-2xl border-2 border-white/20 object-cover shadow-2xl shadow-black/60"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </LandingPagePreview>
    )
}
