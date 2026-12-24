import { useState } from "react"

import { LandingPagePreview } from "./LandingPagePreview"

interface PreviewFaq {
    question: string
    answer: string
}

// Same fallbacks the landing page uses when the CMS list is empty.
const FALLBACK_FAQS: { q: string; a: string }[] = [
    {
        q: "Do customers need to install anything?",
        a: "No. They keep using Messenger, TikTok, Telegram or whichever chat app they already use. Your staff review orders in any mobile browser, no app store needed.",
    },
    {
        q: "What languages do customers understand?",
        a: "Burmese, English, or mixed Burmese-English. Customers write however they naturally chat, including abbreviations and typos.",
    },
    {
        q: "What if the AI gets an order wrong?",
        a: "Nothing is final until your staff confirm it. Reviewers can edit any field, including items, quantities and customer details, before confirming. If the AI fails completely, staff can enter the order with a normal form.",
    },
    {
        q: "Is my shop's chat data safe?",
        a: "Each shop's data is stored in its own isolated database, staff logins support two-factor authentication, and audit logs record every confirm and edit.",
    },
    {
        q: "How long does setup take?",
        a: "Connect your chat channels, add your products and stock, and invite your staff. Most shops are taking chat orders within days.",
    },
    {
        q: "What happens after the demo?",
        a: "If BreezyStall fits your shop, we'll set up your workspace and pick a plan together. You can start on a trial and decide after using it with real chats.",
    },
]

// Port of breezystall-landing src/components/landing/faq.tsx + faq-item.tsx.
export function FaqsPreview({
    faqs,
    className,
}: {
    faqs: PreviewFaq[] | undefined
    className?: string
}) {
    const [openIndex, setOpenIndex] = useState<number | null>(null)

    const items =
        faqs && faqs.length > 0
            ? faqs.map((f) => ({ q: f.question, a: f.answer }))
            : FALLBACK_FAQS

    return (
        <LandingPagePreview scrollable className={className}>
            <section className="border-t border-line bg-panel/80 backdrop-blur-sm">
                <div className="mx-auto max-w-4xl px-6 py-28 sm:px-12 sm:py-40 lg:px-20">
                    <div>
                        <div className="text-center">
                            <h2 className="font-serif text-4xl uppercase leading-tight sm:text-5xl">
                                Common questions
                            </h2>
                        </div>
                    </div>

                    <div className="mt-14 space-y-px overflow-hidden rounded-lg border border-line bg-line">
                        {items.map((faq, i) => {
                            const open = openIndex === i
                            return (
                                <div key={faq.q}>
                                    <div
                                        className={`bg-panel px-6 py-5 transition-colors ${open ? "bg-panel-2" : ""}`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setOpenIndex(
                                                    open ? null : i
                                                )
                                            }
                                            aria-expanded={open}
                                            className="flex w-full cursor-pointer items-center justify-between gap-4 text-left font-medium text-foreground transition-colors hover:text-brand-400"
                                        >
                                            {faq.q}
                                            <span
                                                className={`text-accent-400 transition-transform ${open ? "rotate-45" : ""}`}
                                            >
                                                +
                                            </span>
                                        </button>
                                        {open && (
                                            <p className="mt-3 text-base leading-7 text-muted">
                                                {faq.a}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </section>
        </LandingPagePreview>
    )
}
