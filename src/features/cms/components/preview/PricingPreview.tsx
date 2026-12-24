import type { Plan } from "@/features/billing/api"

import type { CmsPlanItem } from "../../api"
import { LandingPagePreview } from "./LandingPagePreview"

interface PreviewTier {
    name: string
    description: string
    features: string[]
    highlighted: boolean
    recommended?: boolean
    planId?: string
}

// Same fallbacks the landing page uses when the CMS list is empty.
const FALLBACK_TIERS: PreviewTier[] = [
    {
        name: "Starter",
        description: "For a single shop getting started.",
        features: [
            "1 chat channel",
            "AI order drafts",
            "Staff review and confirm",
            "Product catalog and stock sync",
            "Email support",
        ],
        highlighted: false,
    },
    {
        name: "Growth",
        description: "For busy shops that need more control.",
        features: [
            "Multiple chat channels",
            "Multiple staff accounts",
            "Role-based permissions",
            "Audit logs",
            "Product aliases and matching",
            "Priority support",
        ],
        highlighted: true,
        recommended: true,
    },
    {
        name: "Pro",
        description: "For multi-shop owners and growing teams.",
        features: [
            "Unlimited staff accounts",
            "Everything in Growth",
            "Multi-shop management",
            "API access",
            "Sales analytics",
            "Dedicated onboarding",
        ],
        highlighted: false,
    },
]

function centerRecommended(tiers: PreviewTier[]): PreviewTier[] {
    const index = tiers.findIndex((tier) => tier.recommended)
    if (index === -1) return tiers

    const recommended = tiers[index]
    const rest = tiers.filter((_, i) => i !== index)
    const middle = Math.floor(tiers.length / 2)

    return [
        ...rest.slice(0, middle),
        recommended,
        ...rest.slice(middle),
    ]
}

// Mirrors PublicCmsServiceImpl.bulletText: label wins, else feature name.
function bulletText(item: CmsPlanItem): string {
    if (item.label && item.label.trim()) return item.label
    return item.featureName
}

// Port of breezystall-landing src/components/landing/pricing.tsx + pricing-card.tsx.
// `highlightPlanId` marks the plan whose bullets are being edited.
export function PricingPreview({
    plans,
    itemsByPlan,
    highlightPlanId,
    className,
}: {
    plans: Plan[] | undefined
    itemsByPlan: Record<string, CmsPlanItem[]>
    highlightPlanId?: string
    className?: string
}) {
    const activePlans = (plans ?? [])
        .filter((plan) => plan.active)
        .sort((a, b) => a.sortOrder - b.sortOrder)

    const tiers: PreviewTier[] = centerRecommended(
        activePlans.length > 0
            ? activePlans.map((plan) => ({
                  planId: plan.id,
                  name: plan.name,
                  description: plan.description ?? "",
                  features: (itemsByPlan[plan.id] ?? [])
                      .filter((item) => item.visible)
                      .sort((a, b) => a.sortOrder - b.sortOrder)
                      .map(bulletText)
                      .filter((text) => text.trim() !== ""),
                  highlighted: plan.isRecommended,
                  recommended: plan.isRecommended,
              }))
            : FALLBACK_TIERS
    )

    return (
        <LandingPagePreview scrollable className={className}>
            <section className="border-t border-line">
                <div className="w-full px-6 py-28 sm:px-12 sm:py-40 lg:px-20">
                    <div>
                        <div className="mx-auto max-w-2xl text-center">
                            <h2 className="font-serif text-4xl uppercase leading-tight sm:text-5xl">
                                Plans and pricing
                            </h2>
                            <p className="mx-auto mt-6 max-w-xl text-lg text-muted">
                                Every plan starts with a free demo. Pricing is
                                quoted in Kyat during onboarding, and you can
                                change plans anytime.
                            </p>
                        </div>
                    </div>

                    <div className="mt-16 flex flex-wrap justify-center gap-6">
                        {tiers.map((tier) => (
                            <div
                                key={tier.name}
                                className={
                                    tiers.length === 1
                                        ? "w-full sm:max-w-md"
                                        : "w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
                                }
                            >
                                <div
                                    className={`flex h-full flex-col rounded-lg border p-7 transition-all duration-300 hover:-translate-y-1 ${
                                        tier.highlighted
                                            ? "border-brand-500/60 bg-panel-2"
                                            : "border-line bg-panel"
                                    } ${tier.planId === highlightPlanId ? "ring-2 ring-accent-400 ring-offset-4 ring-offset-background" : ""}`}
                                >
                                    {tier.recommended && (
                                        <span className="mb-3 w-fit rounded-full border border-accent-400/50 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider text-accent-300">
                                            Recommended
                                        </span>
                                    )}
                                    {tier.planId === highlightPlanId && (
                                        <span className="mb-3 w-fit rounded-full border border-accent-400/50 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider text-accent-300">
                                            Editing
                                        </span>
                                    )}
                                    <h3 className="font-serif text-2xl">
                                        {tier.name}
                                    </h3>
                                    <p className="mt-1 text-base text-muted">
                                        {tier.description}
                                    </p>
                                    <ul className="mt-6 flex-1 space-y-3">
                                        {tier.features.map((feature) => (
                                            <li
                                                key={feature}
                                                className="flex items-start gap-2.5 text-base text-foreground/90"
                                            >
                                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent-400" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </LandingPagePreview>
    )
}
