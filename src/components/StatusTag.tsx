import { useId } from "react"

import { cn } from "@/lib/utils"

export type StatusTone =
    | "draft"
    | "asked"
    | "back"
    | "yes"
    | "planned"
    | "partly"
    | "problem"
    | "paused"
    | "done"

interface ToneStyle {
    /** tag background / word, light and dark */
    tag: string
    /** seal colour */
    seal: string
    /** full = decided, empty = open, half = partly, dashed = draft */
    fill: "full" | "empty" | "half" | "dashed"
    sign: keyof typeof SIGN
}

const TONES: Record<StatusTone, ToneStyle> = {
    draft: {
        tag: "bg-white text-[#646464] dark:bg-[#191919] dark:text-[#acacac]",
        seal: "#747474",
        fill: "dashed",
        sign: "pen",
    },
    asked: {
        tag: "bg-[#fef3d4] text-[#9c5700] dark:bg-[#291b07] dark:text-[#fcc414]",
        seal: "#e09800",
        fill: "empty",
        sign: "arrow",
    },
    back: {
        tag: "bg-[#fee8f0] text-[#c81c60] dark:bg-[#37172e] dark:text-[#fc7cc8]",
        seal: "#e83c80",
        fill: "empty",
        sign: "back",
    },
    yes: {
        tag: "bg-[#e5f3fe] text-[#0c68b0] dark:bg-[#0a2743] dark:text-[#68b4fc]",
        seal: "#0c94fc",
        fill: "full",
        sign: "tick",
    },
    planned: {
        tag: "bg-[#f3effe] text-[#6c24d8] dark:bg-[#2a1f46] dark:text-[#b4a0fc]",
        seal: "#6c54d0",
        fill: "empty",
        sign: "clock",
    },
    partly: {
        tag: "bg-[#ffeed5] text-[#b84600] dark:bg-[#321d0b] dark:text-[#fc9850]",
        seal: "#f46814",
        fill: "half",
        sign: "none",
    },
    problem: {
        tag: "bg-[#fbebea] text-[#c4282c] dark:bg-[#300b14] dark:text-[#fc8484]",
        seal: "#e44448",
        fill: "full",
        sign: "mark",
    },
    paused: {
        tag: "bg-[#e6f8fb] text-[#0e7288] dark:bg-[#082b35] dark:text-[#48c8e4]",
        seal: "#00a0c4",
        fill: "empty",
        sign: "pause",
    },
    done: {
        tag: "bg-[#eaf5f0] text-[#007a48] dark:bg-[#09251a] dark:text-[#3cd48c]",
        seal: "#2ca068",
        fill: "full",
        sign: "tick",
    },
}

const SEAL =
    Array.from({ length: 161 }, (_, i) => {
        const a = (i / 160) * Math.PI * 2
        const r = 9 + 0.62 * Math.cos(a * 8)
        return `${i ? "L" : "M"}${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`
    }).join("") + "z"

const SIGN = {
    pen: "M9.2 14.8l.5-2.1 4.3-4.3 1.6 1.6-4.3 4.3z",
    arrow: "M8.4 12h7M12.8 9.3l2.7 2.7-2.7 2.7",
    back: "M9 10.4h4a2.3 2.3 0 0 1 0 4.6h-1.6M10.8 8.4l-2 2 2 2",
    tick: "M8.6 12.3l2.4 2.3 4.5-4.8",
    clock: "M12 7.8V12l2.6 1.7",
    pause: "M10.2 9.2v5.6M13.8 9.2v5.6",
    mark: "M12 7.9v4.8M12 15.6v.1",
    none: "",
} as const

function Seal({ tone }: { tone: StatusTone }) {
    const clipId = useId()
    const t = TONES[tone]
    const open = t.fill === "empty" || t.fill === "dashed"
    const ink = t.fill === "full" ? "#ffffff" : t.seal

    return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
            {t.fill === "half" && (
                <>
                    <clipPath id={clipId}>
                        <rect x="0" y="11.6" width="24" height="12.4" />
                    </clipPath>
                    <path d={SEAL} fill={t.seal} clipPath={`url(#${clipId})`} />
                    <path
                        d={SEAL}
                        fill="none"
                        stroke={t.seal}
                        strokeWidth="1.4"
                    />
                </>
            )}
            {t.fill === "full" && <path d={SEAL} fill={t.seal} />}
            {open && (
                <path
                    d={SEAL}
                    fill="none"
                    stroke={t.seal}
                    strokeWidth="1.4"
                    strokeDasharray={t.fill === "dashed" ? "2.5 2" : undefined}
                />
            )}
            {SIGN[t.sign] && (
                <path
                    d={SIGN[t.sign]}
                    fill="none"
                    stroke={ink}
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            )}
        </svg>
    )
}

export function StatusTag({
    tone,
    className,
    children,
}: {
    tone: StatusTone
    className?: string
    children: React.ReactNode
}) {
    return (
        <span
            className={cn(
                "inline-flex h-6 w-fit items-center gap-1.5 rounded-full pl-2 pr-2.5 text-xs font-medium whitespace-nowrap",
                TONES[tone].tag,
                className
            )}
        >
            <Seal tone={tone} />
            {children}
        </span>
    )
}

export function ActiveStatusTag({
    active,
    className,
}: {
    active: boolean
    className?: string
}) {
    return active ? (
        <StatusTag tone="done" className={className}>
            Active
        </StatusTag>
    ) : (
        <StatusTag tone="paused" className={className}>
            Inactive
        </StatusTag>
    )
}
