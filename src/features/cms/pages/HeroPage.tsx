import { zodResolver } from "@hookform/resolvers/zod"
import { ImagePlus, Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"

import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"

import { useCmsHome, useUpdateCmsHome } from "../hooks"
import { HeroPreview } from "../components/preview/HeroPreview"
import { ImageCropDialog } from "../components/ImageCropDialog"

const heroSchema = z.object({
    headline: z
        .string()
        .trim()
        .min(1, "Headline is required")
        .max(255, "Headline must not exceed 255 characters"),
    headlineAccent: z.string(),
    subheadline: z.string(),
})

type HeroFormValues = z.infer<typeof heroSchema>

// Mirrors the backend validation: desktop ~16:9, mobile ~9:19, ±5% tolerance.
const RATIO_CHECKS = {
    desktop: { ratio: 16 / 9, tolerance: 0.05, label: "16:9" },
    mobile: { ratio: 9 / 19, tolerance: 0.05, label: "9:19" },
} as const

function checkRatio(
    file: File,
    kind: keyof typeof RATIO_CHECKS
): Promise<{ error: string | null; needsCrop: boolean }> {
    const { ratio, tolerance, label } = RATIO_CHECKS[kind]
    return new Promise((resolve) => {
        const url = URL.createObjectURL(file)
        const image = new Image()
        image.onload = () => {
            URL.revokeObjectURL(url)
            const actual = image.naturalWidth / image.naturalHeight
            if (Math.abs(actual - ratio) / ratio <= tolerance) {
                resolve({ error: null, needsCrop: false })
            } else {
                resolve({
                    error: `Image must be close to ${label} — crop it below or choose another`,
                    needsCrop: true,
                })
            }
        }
        image.onerror = () => {
            URL.revokeObjectURL(url)
            resolve({ error: "File is not a readable image", needsCrop: false })
        }
        image.src = url
    })
}

function ImagePicker({
    id,
    label,
    hint,
    currentUrl,
    fileName,
    previewUrl,
    error,
    onSelect,
}: {
    id: string
    label: string
    hint: string
    currentUrl: string | null | undefined
    fileName: string | null
    previewUrl: string | null
    error: string | null
    onSelect: (file: File | null) => void
}) {
    const preview = previewUrl ?? currentUrl

    return (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            <label
                htmlFor={id}
                className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed px-4 py-16 text-sm text-muted-foreground hover:bg-muted/50"
            >
                <ImagePlus className="mr-2 size-4" />
                {fileName ?? "Choose image…"}
            </label>
            <input
                id={id}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                    const next = event.target.files?.[0] ?? null
                    onSelect(next)
                    event.target.value = ""
                }}
            />
            {preview && (
                <img
                    src={preview}
                    alt={label}
                    className="mt-1 max-h-40 w-fit rounded-md border object-contain"
                />
            )}
            <p className="text-xs text-muted-foreground">{hint}</p>
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    )
}

export default function HeroPage() {
    const homeQuery = useCmsHome()
    const updateHome = useUpdateCmsHome()
    const home = homeQuery.data

    const [desktopFile, setDesktopFile] = useState<File | null>(null)
    const [mobileFile, setMobileFile] = useState<File | null>(null)
    const [desktopPreview, setDesktopPreview] = useState<string | null>(null)
    const [mobilePreview, setMobilePreview] = useState<string | null>(null)
    const [desktopError, setDesktopError] = useState<string | null>(null)
    const [mobileError, setMobileError] = useState<string | null>(null)
    const [cropRequest, setCropRequest] = useState<{
        file: File
        kind: keyof typeof RATIO_CHECKS
    } | null>(null)

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors, isDirty, isSubmitting },
    } = useForm<HeroFormValues>({
        resolver: zodResolver(heroSchema),
        defaultValues: { headline: "", headlineAccent: "", subheadline: "" },
    })

    useEffect(() => {
        if (home) {
            reset({
                headline: home.headline ?? "",
                headlineAccent: home.headlineAccent ?? "",
                subheadline: home.subheadline ?? "",
            })
        }
    }, [home, reset])

    const pick =
        (
            kind: keyof typeof RATIO_CHECKS,
            setFile: (f: File | null) => void,
            setPreview: (url: string | null) => void,
            setError: (e: string | null) => void
        ) =>
        async (file: File | null) => {
            setError(null)
            if (!file) {
                setFile(null)
                setPreview(null)
                return
            }
            const { error, needsCrop } = await checkRatio(file, kind)
            if (needsCrop) {
                setError(error)
                setCropRequest({ file, kind })
            } else if (error) {
                setFile(null)
                setPreview(null)
                setError(error)
            } else {
                setFile(file)
                setPreview(URL.createObjectURL(file))
            }
        }

    const applyCropped = (file: File) => {
        const preview = URL.createObjectURL(file)
        if (cropRequest?.kind === "desktop") {
            setDesktopFile(file)
            setDesktopPreview(preview)
            setDesktopError(null)
        } else {
            setMobileFile(file)
            setMobilePreview(preview)
            setMobileError(null)
        }
        setCropRequest(null)
    }

    const cancelCrop = () => {
        const kind = cropRequest?.kind
        setCropRequest(null)
        if (kind === "desktop") setDesktopError(null)
        else if (kind === "mobile") setMobileError(null)
    }

    const hasChanges =
        isDirty || desktopFile !== null || mobileFile !== null

    const headline = useWatch({ control, name: "headline" })
    const headlineAccent = useWatch({ control, name: "headlineAccent" })
    const subheadline = useWatch({ control, name: "subheadline" })

    const onSubmit = async (values: HeroFormValues) => {
        if (!hasChanges) return
        try {
            await updateHome.mutateAsync({
                headline: values.headline.trim(),
                headlineAccent: values.headlineAccent.trim() || null,
                subheadline: values.subheadline.trim() || null,
                desktopImage: desktopFile,
                mobileImage: mobileFile,
            })
            setDesktopFile(null)
            setMobileFile(null)
            setDesktopPreview(null)
            setMobilePreview(null)
            toastSuccess("Home content updated")
        } catch (error) {
            if (
                error instanceof ApiError &&
                error.errorCode === "VALIDATION_ERROR"
            ) {
                toastApiError(error, "Failed to update home content.")
                return
            }
            toastApiError(error, "Failed to update home content.")
        }
    }

    if (homeQuery.isPending) {
        return <p className="text-sm text-muted-foreground">Loading…</p>
    }

    return (
        <div className="flex flex-col gap-4">
            <PageBreadcrumb />

            <div className="grid gap-4 lg:grid-cols-3">
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-4 lg:col-span-1"
                noValidate
            >
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="hero-headline">Headline</Label>
                    <Input
                        id="hero-headline"
                        autoComplete="off"
                        aria-invalid={!!errors.headline}
                        {...register("headline")}
                    />
                    {errors.headline && (
                        <p className="text-sm text-destructive">
                            {errors.headline.message}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="hero-accent">
                        Headline accent (optional)
                    </Label>
                    <Input
                        id="hero-accent"
                        autoComplete="off"
                        placeholder="Highlighted part of the headline"
                        {...register("headlineAccent")}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="hero-subheadline">
                        Subheadline
                    </Label>
                    <Textarea
                        id="hero-subheadline"
                        rows={3}
                        {...register("subheadline")}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <ImagePicker
                        id="hero-desktop-image"
                        label="Desktop screenshot"
                        hint="16:9, e.g. 1600×900"
                        currentUrl={home?.desktopImageUrl}
                        fileName={desktopFile?.name ?? null}
                        previewUrl={desktopPreview}
                        error={desktopError}
                        onSelect={pick(
                            "desktop",
                            setDesktopFile,
                            setDesktopPreview,
                            setDesktopError
                        )}
                    />
                    <ImagePicker
                        id="hero-mobile-image"
                        label="Mobile screenshot"
                        hint="9:19 portrait, e.g. 900×1900"
                        currentUrl={home?.mobileImageUrl}
                        fileName={mobileFile?.name ?? null}
                        previewUrl={mobilePreview}
                        error={mobileError}
                        onSelect={pick(
                            "mobile",
                            setMobileFile,
                            setMobilePreview,
                            setMobileError
                        )}
                    />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button
                        type="submit"
                        disabled={isSubmitting || !hasChanges}
                    >
                        {isSubmitting && (
                            <Loader2 className="animate-spin" />
                        )}
                        Save changes
                    </Button>
                </div>
            </form>

            <HeroPreview
                className="lg:col-span-2"
                headline={headline}
                headlineAccent={headlineAccent || null}
                subheadline={subheadline || null}
                desktopImageUrl={
                    desktopPreview ?? home?.desktopImageUrl ?? null
                }
                mobileImageUrl={mobilePreview ?? home?.mobileImageUrl ?? null}
            />
            </div>

            {cropRequest && (
                <ImageCropDialog
                    file={cropRequest.file}
                    aspect={RATIO_CHECKS[cropRequest.kind].ratio}
                    title={
                        cropRequest.kind === "desktop"
                            ? "Crop desktop image"
                            : "Crop mobile image"
                    }
                    description={`Drag and zoom to select a ${RATIO_CHECKS[cropRequest.kind].label} area.`}
                    onCropped={applyCropped}
                    onCancel={cancelCrop}
                />
            )}
        </div>
    )
}
