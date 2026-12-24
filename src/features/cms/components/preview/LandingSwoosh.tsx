import { useEffect, useId, useRef, useState } from "react"

import { SwooshCurve, type Point } from "./swoosh-line"

// Port of breezystall-landing src/components/landing/swoosh.tsx.
// Adapted for the preview frame: absolute inset-0 (the frame stands in for
// the viewport, and the swoosh is viewport-relative on the real page).
// Gradient/filter ids are namespaced so multiple previews can coexist.
const SAMPLES = 92
const T_MAX = 1.52 // extend past the origin so the thick tip exits the top edge

function sampleRay(scale = 1, dx = 0, tMax = T_MAX): Point[] {
    const pts: Point[] = []
    for (let i = 0; i <= SAMPLES; i++) {
        const t = (i / SAMPLES) * tMax
        const u = 1 - t
        pts.push({
            x:
                15 *
                Math.sign(u) *
                Math.pow(Math.abs(u), 2.5) *
                6.4 *
                scale +
                dx,
            y: 10 * u * 9.6 * scale,
        })
    }
    return pts
}

const RAY = sampleRay(1)
const RAY_COMPANION = sampleRay(1, 8)

const RAYS = [
    {
        points: RAY,
        core: { startWidth: 0.3, endWidth: 10, opacity: 0.95 },
        glow: { startWidth: 0.7, endWidth: 22, opacity: 0.3 },
    },
    {
        points: RAY_COMPANION,
        core: { startWidth: 0.15, endWidth: 1.5, opacity: 0.55 },
        glow: { startWidth: 0.35, endWidth: 4, opacity: 0.15 },
    },
]

export function LandingSwoosh() {
    const ref = useRef<HTMLDivElement>(null)
    const uid = useId().replace(/[^a-zA-Z0-9]/g, "")
    const [viewH, setViewH] = useState(100)

    useEffect(() => {
        const el = ref.current
        if (!el) return

        const update = () => {
            const w = el.clientWidth
            const h = el.clientHeight
            if (w > 0 && h > 0) setViewH((100 * h) / w)
        }

        update()
        const ro = new ResizeObserver(update)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    const yScale = viewH / 100
    const gradId = `swoosh-grad-${uid}`
    const glowId = `ray-glow-${uid}`
    const softId = `ray-soft-${uid}`

    return (
        <div
            ref={ref}
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
        >
            <svg
                viewBox={`0 0 100 ${viewH}`}
                preserveAspectRatio="none"
                className="h-full w-full"
            >
                <defs>
                    <linearGradient
                        id={gradId}
                        x1="100%"
                        y1="100%"
                        x2="0%"
                        y2="0%"
                    >
                        <stop offset="0%" stopColor="#c9853a" stopOpacity="0" />
                        <stop offset="40%" stopColor="#c9853a" stopOpacity="0.5" />
                        <stop offset="70%" stopColor="#5789d9" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#93b4ec" stopOpacity="0.95" />
                    </linearGradient>
                    <filter
                        id={glowId}
                        x="-50%"
                        y="-50%"
                        width="200%"
                        height="200%"
                    >
                        <feGaussianBlur stdDeviation="1.4" />
                    </filter>
                    <filter
                        id={softId}
                        x="-50%"
                        y="-50%"
                        width="200%"
                        height="200%"
                    >
                        <feGaussianBlur stdDeviation="0.45" />
                    </filter>
                </defs>
                {RAYS.map((ray, i) => {
                    const points = ray.points.map((p) => ({
                        x: p.x,
                        y: p.y * yScale,
                    }))
                    return (
                        <g key={i}>
                            <SwooshCurve
                                points={points}
                                startWidth={ray.glow.startWidth}
                                endWidth={ray.glow.endWidth}
                                opacity={ray.glow.opacity}
                                fill={`url(#${gradId})`}
                                filter={`url(#${glowId})`}
                            />
                            <SwooshCurve
                                points={points}
                                startWidth={ray.core.startWidth}
                                endWidth={ray.core.endWidth}
                                opacity={ray.core.opacity}
                                fill={`url(#${gradId})`}
                                filter={`url(#${softId})`}
                            />
                        </g>
                    )
                })}
            </svg>
        </div>
    )
}
