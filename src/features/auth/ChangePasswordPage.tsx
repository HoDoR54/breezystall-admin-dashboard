import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Logo } from "@/components/Brand"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ApiError } from "@/lib/types"
import { useAuthStore } from "./store"
import { useChangePassword, useLogout } from "./hooks"

const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string(),
    })
    .refine((v) => v.newPassword === v.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    })

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>

function changePasswordErrorMessage(error: unknown): string {
    if (error instanceof ApiError) {
        if (error.errorCode === "AUTH_INVALID_CURRENT_PASSWORD") {
            return "Current password is incorrect"
        }
        if (error.errorCode === "AUTH_PASSWORD_UNCHANGED") {
            return error.message
        }
        if (error.errorCode === "VALIDATION_ERROR") {
            const first = Object.values(error.validationErrors ?? {})[0]
            if (first) return first
        }
    }
    return "Something went wrong. Please try again."
}

export default function ChangePasswordPage() {
    const email = useAuthStore((s) => s.user?.email)
    const forced = useAuthStore((s) => s.user?.mustChangePassword)
    const changePassword = useChangePassword()
    const logout = useLogout()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ChangePasswordFormValues>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
    })

    const onSubmit = (values: ChangePasswordFormValues) => {
        changePassword.mutate({
            currentPassword: values.currentPassword,
            newPassword: values.newPassword,
        })
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center p-6">
            <Card className="w-full max-w-sm">
                <CardHeader className="items-center text-center">
                    <Logo className="mb-3 h-12 w-12" />
                    <CardTitle className="text-xl">
                        {forced ? "Set a new password" : "Change password"}
                    </CardTitle>
                    {forced && (
                        <p className="text-sm text-muted-foreground">
                            Your account was created with a temporary password.
                            Choose a new one to continue{email ? ` — ${email}` : ""}.
                        </p>
                    )}
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-4"
                        noValidate
                    >
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="currentPassword">
                                Current password
                            </Label>
                            <Input
                                id="currentPassword"
                                type="password"
                                autoComplete="current-password"
                                aria-invalid={!!errors.currentPassword}
                                {...register("currentPassword")}
                            />
                            {errors.currentPassword && (
                                <p className="text-sm text-destructive">
                                    {errors.currentPassword.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="newPassword">New password</Label>
                            <Input
                                id="newPassword"
                                type="password"
                                autoComplete="new-password"
                                aria-invalid={!!errors.newPassword}
                                {...register("newPassword")}
                            />
                            {errors.newPassword && (
                                <p className="text-sm text-destructive">
                                    {errors.newPassword.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="confirmPassword">
                                Confirm new password
                            </Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                autoComplete="new-password"
                                aria-invalid={!!errors.confirmPassword}
                                {...register("confirmPassword")}
                            />
                            {errors.confirmPassword && (
                                <p className="text-sm text-destructive">
                                    {errors.confirmPassword.message}
                                </p>
                            )}
                        </div>

                        {changePassword.isError && (
                            <p role="alert" className="text-sm text-destructive">
                                {changePasswordErrorMessage(
                                    changePassword.error
                                )}
                            </p>
                        )}

                        <Button
                            type="submit"
                            disabled={changePassword.isPending}
                            className="w-full"
                        >
                            {changePassword.isPending && (
                                <Loader2 className="animate-spin" />
                            )}
                            Update password
                        </Button>

                        {!forced && (
                            <Button
                                type="button"
                                variant="ghost"
                                disabled={logout.isPending}
                                onClick={() => logout.mutate()}
                                className="w-full"
                            >
                                Sign out
                            </Button>
                        )}
                    </form>
                </CardContent>
            </Card>
        </main>
    )
}
