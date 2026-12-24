import { LandingPagePreview } from "./LandingPagePreview"

interface PreviewFeature {
    title: string
    description: string | null
}

// Same fallbacks the landing page uses when the CMS list is empty.
const FALLBACK_FEATURES: { title: string; description: string }[] = [
    {
        title: "Orders from every chat",
        description:
            "Customers message you on Messenger, TikTok, Telegram or other channels. Every conversation becomes an order in one place.",
    },
    {
        title: "Burmese and mixed-language orders",
        description:
            "Burmese, English, or both. Casual messages like 'အနီလေးနှစ်ခု ယူမယ်နော်' are understood, typos and all.",
    },
    {
        title: "AI-drafted orders",
        description:
            "After a quiet moment, the AI extracts items, variants, quantities, changes and cancellations, plus the customer's name, phone and address.",
    },
    {
        title: "Orders that stay current",
        description:
            "When a customer changes their mind mid-chat, BreezyStall drafts the edit for staff to approve instead of starting over.",
    },
    {
        title: "Stock that stays in sync",
        description:
            "Confirming reserves stock, shipping deducts it, cancelling releases it. Product matching handles aliases and fuzzy names.",
    },
    {
        title: "A team that can be trusted",
        description:
            "Owners, staff and reviewers get their own logins with role-based permissions, two-factor authentication and audit logs.",
    },
]

// Port of breezystall-landing src/components/landing/features.tsx + feature-card.tsx.
export function FeaturesPreview({
    features,
    className,
}: {
    features: PreviewFeature[] | undefined
    className?: string
}) {
    const items =
        features && features.length > 0
            ? features.map((f) => ({
                  title: f.title,
                  description: f.description ?? "",
              }))
            : FALLBACK_FEATURES

    return (
        <LandingPagePreview scrollable className={className}>
            <section className="border-t border-line">
                <div className="w-full px-6 py-28 sm:px-12 sm:py-40 lg:px-20">
                    <div>
                        <div className="max-w-2xl">
                            <h2 className="font-serif text-4xl uppercase leading-tight sm:text-5xl">
                                Everything your shop needs
                            </h2>
                        </div>
                    </div>

                    <div className="mt-14 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((feature) => (
                            <div key={feature.title} className="bg-panel">
                                <div className="bg-panel p-8 transition-colors hover:bg-panel-2 sm:p-10">
                                    <h3 className="text-lg font-medium text-foreground">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-3 text-base leading-7 text-muted">
                                        {feature.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div>
                        <p className="mt-10 text-base text-muted">
                            Customers keep using their chat apps. Staff review
                            orders from any phone, and every confirm, edit and
                            cancel is logged.{" "}
                            <a
                                href="#pricing"
                                className="text-brand-400 hover:text-brand-500"
                            >
                                See plans
                            </a>
                        </p>
                    </div>
                </div>
            </section>
        </LandingPagePreview>
    )
}
