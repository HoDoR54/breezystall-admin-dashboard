import { LandingPagePreview } from "./LandingPagePreview"

interface PreviewStep {
    title: string
    description: string | null
}

// Same fallbacks the landing page uses when the CMS list is empty.
const FALLBACK_STEPS: { title: string; description: string }[] = [
    {
        title: "Connect your shop",
        description:
            "Link your chat channels, add your products and stock, and invite your staff with the right roles.",
    },
    {
        title: "Chats become order drafts",
        description:
            "Customers order in Burmese or mixed Burmese-English on Messenger, TikTok or Telegram. After a quiet period, the AI drafts the order.",
    },
    {
        title: "Confirm and run the shop",
        description:
            "Staff review, edit and confirm. Stock, orders and audit logs stay in sync from chat to delivery.",
    },
]

// Port of breezystall-landing src/components/landing/how-it-works.tsx + step-card.tsx.
export function StepsPreview({
    steps,
    className,
}: {
    steps: PreviewStep[] | undefined
    className?: string
}) {
    const items =
        steps && steps.length > 0
            ? steps.map((s) => ({
                  title: s.title,
                  description: s.description ?? "",
              }))
            : FALLBACK_STEPS

    return (
        <LandingPagePreview scrollable className={className}>
            <section className="border-t border-line bg-panel/80 backdrop-blur-sm">
                <div className="w-full px-6 py-28 sm:px-12 sm:py-40 lg:px-20">
                    <div>
                        <div className="mx-auto max-w-2xl text-center">
                            <h2 className="font-serif text-4xl uppercase leading-tight sm:text-5xl">
                                How it works
                            </h2>
                        </div>
                    </div>

                    <div className="mx-auto mt-16 grid max-w-5xl gap-10 md:grid-cols-3 md:gap-8">
                        {items.map((step, i) => (
                            <div key={step.title}>
                                <div className="border-t border-line pt-6">
                                    <p className="text-sm font-medium text-accent-400/80">
                                        Step {i + 1}
                                    </p>
                                    <h3 className="mt-3 font-medium text-foreground">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 text-base leading-7 text-muted">
                                        {step.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div>
                        <div className="mt-16 text-center">
                            <a
                                href="#pricing"
                                className="inline-block rounded-md bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition-colors hover:bg-foreground/90"
                            >
                                See plans
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </LandingPagePreview>
    )
}
