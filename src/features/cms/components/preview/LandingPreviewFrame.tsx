import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

// Landing sections are designed for a ~1440px desktop viewport. We render at
// that fixed width and scale uniformly so proportions match the real page.
const DESIGN_WIDTH = 1440
const DESIGN_MIN_HEIGHT = 810

export function LandingPreviewFrame({
    children,
    className,
    scrollable = false,
    background,
}: {
    children: ReactNode
    className?: string
    // Fit both dimensions without scrolling (hero), or fit width and let the
    // frame scroll vertically when content is taller than the 16:9 box.
    scrollable?: boolean
    // Rendered behind the scaled content, inside the frame — for page chrome
    // like the landing swoosh that must stay pinned to the visible area.
    background?: ReactNode
}) {
    const containerRef = useRef<HTMLDivElement>(null)
    const innerRef = useRef<HTMLDivElement>(null)
    const [view, setView] = useState({ scale: 0, x: 0, y: 0, height: 0 })

    useEffect(() => {
        const outer = containerRef.current
        const inner = innerRef.current
        if (!outer || !inner) return

        const update = () => {
            const w = outer.clientWidth
            const h = outer.clientHeight
            if (w === 0) return
            if (scrollable) {
                const scale = w / DESIGN_WIDTH
                const designH = Math.max(
                    inner.scrollHeight,
                    h / scale
                )
                setView({ scale, x: 0, y: 0, height: designH * scale })
            } else {
                const designH = Math.max(
                    inner.scrollHeight,
                    DESIGN_MIN_HEIGHT
                )
                const scale = Math.min(w / DESIGN_WIDTH, h / designH)
                setView({
                    scale,
                    x: (w - DESIGN_WIDTH * scale) / 2,
                    y: (h - designH * scale) / 2,
                    height: 0,
                })
            }
        }

        update()
        const observer = new ResizeObserver(update)
        observer.observe(outer)
        observer.observe(inner)
        return () => observer.disconnect()
    }, [scrollable])

    return (
        <div
            ref={containerRef}
            className={cn(
                "landing-preview relative aspect-[16/9] w-full rounded-lg border bg-background",
                scrollable ? "overflow-y-auto overflow-x-hidden" : "overflow-hidden",
                className
            )}
            onClick={(event) => {
                if ((event.target as HTMLElement).closest("a")) {
                    event.preventDefault()
                }
            }}
        >
            {background}
            {scrollable ? (
                <div style={{ height: view.height }}>
                    <div
                        ref={innerRef}
                        className="absolute left-0 top-0"
                        style={{
                            width: DESIGN_WIDTH,
                            transform: `scale(${view.scale})`,
                            transformOrigin: "top left",
                        }}
                    >
                        {children}
                    </div>
                </div>
            ) : (
                <div
                    ref={innerRef}
                    className="absolute left-0 top-0"
                    style={{
                        width: DESIGN_WIDTH,
                        transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
                        transformOrigin: "top left",
                    }}
                >
                    {children}
                </div>
            )}
        </div>
    )
}
