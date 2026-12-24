import type { ReactNode } from "react"

import { LandingPreviewFrame } from "./LandingPreviewFrame"
import { LandingSwoosh } from "./LandingSwoosh"
import { SiteHeaderPreview } from "./SiteHeaderPreview"

// Common wrapper for landing section previews: the shared 1440px canvas
// plus the landing page chrome (swoosh background + site header) so every
// CMS preview shows the section in context.
export function LandingPagePreview({
    children,
    className,
    scrollable = false,
    headerScrolled = true,
}: {
    children: ReactNode
    className?: string
    scrollable?: boolean
    // Hero sits at the top of the page where the header is transparent;
    // other sections are viewed mid-page where it has the blurred bar.
    headerScrolled?: boolean
}) {
    return (
        <LandingPreviewFrame
            scrollable={scrollable}
            className={className}
            background={<LandingSwoosh />}
        >
            <SiteHeaderPreview scrolled={headerScrolled} />
            {children}
        </LandingPreviewFrame>
    )
}
