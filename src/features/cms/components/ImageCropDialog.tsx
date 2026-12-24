import { Loader2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { FormDialog } from "@/components/FormDialog"
import { Button } from "@/components/ui/button"
import {
    ImageCropper,
    ImageCropperGrid,
    ImageCropperHandles,
    ImageCropperImage,
    ImageCropperSelection,
    ImageCropperViewport,
    ImageCropperZoom,
    cropImage,
    type ImageCrop,
} from "@/components/ui/image-cropper"

export function ImageCropDialog({
    file,
    aspect,
    title,
    description,
    onCropped,
    onCancel,
}: {
    file: File
    aspect: number
    title: string
    description: string
    onCropped: (file: File) => void
    onCancel: () => void
}) {
    const [crop, setCrop] = useState<ImageCrop | null>(null)
    const [busy, setBusy] = useState(false)

    const imageUrl = useMemo(() => URL.createObjectURL(file), [file])
    useEffect(() => {
        const url = imageUrl
        return () => {
            // Deferred: StrictMode's dev remount and in-flight image loads
            // would otherwise hit ERR_FILE_NOT_FOUND on a revoked blob URL.
            setTimeout(() => URL.revokeObjectURL(url), 10_000)
        }
    }, [imageUrl])

    const confirm = async () => {
        if (!crop) return
        const type = ["image/png", "image/jpeg", "image/webp"].includes(
            file.type
        )
            ? file.type
            : "image/png"
        const ext =
            type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg"
        setBusy(true)
        try {
            const cropped = await cropImage(imageUrl, crop, {
                type,
                quality: 0.92,
                name: `${file.name.replace(/\.[^.]+$/, "")}.${ext}`,
            })
            onCropped(cropped)
        } finally {
            setBusy(false)
        }
    }

    return (
        <FormDialog
            open
            onOpenChange={(open) => {
                if (!open) onCancel()
            }}
            title={title}
            className="sm:max-w-2xl"
            footer={
                <>
                    <Button variant="outline" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button onClick={confirm} disabled={busy || !crop}>
                        {busy && <Loader2 className="animate-spin" />}
                        Apply crop
                    </Button>
                </>
            }
        >
            <p className="mb-3 text-sm text-muted-foreground">{description}</p>
            <ImageCropper
                aria-label={title}
                src={imageUrl}
                aspectRatio={aspect}
                onCropChange={(next) => setCrop(next)}
            >
                <ImageCropperViewport>
                    <ImageCropperImage alt={title} />
                    <ImageCropperSelection>
                        <ImageCropperGrid />
                    </ImageCropperSelection>
                    <ImageCropperHandles />
                </ImageCropperViewport>
                <ImageCropperZoom aria-label="Zoom" />
            </ImageCropper>
        </FormDialog>
    )
}
