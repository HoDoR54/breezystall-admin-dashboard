import { cn } from "@/lib/utils"
import logoDark from "@/assets/images/logo-dark.png"
import logo from "@/assets/images/logo.png"

/**
 * Theme-aware BreezyStall logo. `logo-dark` is the dark artwork for light backgrounds,
 * `logo` is the light artwork for dark backgrounds — same swap the sidebar uses.
 */
export function Logo({ className }: { className?: string }) {
    return (
        <>
            <img
                src={logoDark}
                alt="BreezyStall logo"
                className={cn("object-contain dark:hidden", className)}
            />
            <img
                src={logo}
                alt="BreezyStall logo"
                className={cn("hidden object-contain dark:block", className)}
            />
        </>
    )
}

export function Brand({ className }: { className?: string }) {
    return (
        <div className={cn("flex items-center gap-3", className)}>
            <Logo className="h-8 w-8" />
            <span className="text-lg font-bold">BreezyStall</span>
        </div>
    )
}
