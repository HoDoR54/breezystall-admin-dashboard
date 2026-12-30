import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { Navigate, useNavigate, useSearchParams } from "react-router-dom"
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
import { useLogin } from "./hooks"
import { useAuthStore } from "./store"

const loginSchema = z.object({
    email: z.email("Enter a valid email address"),
    password: z.string().min(1, "Password is required"),
})

type LoginFormValues = z.infer<typeof loginSchema>

function loginErrorMessage(error: unknown): string {
    if (error instanceof ApiError) {
        if (error.errorCode === "AUTH_ACCOUNT_DISABLED") {
            return error.message
        }
        if (
            error.errorCode === "AUTH_INVALID_CREDENTIALS" ||
            error.errorCode === "USER_NOT_FOUND" ||
            error.status === 404
        ) {
            return "Invalid email or password"
        }
        if (error.errorCode === "VALIDATION_ERROR") {
            const first = Object.values(error.validationErrors ?? {})[0]
            if (first) return first
        }
    }
    return "Something went wrong. Please try again."
}

export default function LoginPage() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const passwordChanged = searchParams.get("passwordChanged") === "1"
    const accessToken = useAuthStore((s) => s.accessToken)
    const login = useLogin()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    })

    if (accessToken) {
        return <Navigate to="/" replace />
    }

    const onSubmit = (values: LoginFormValues) => {
        login.mutate(values, { onSuccess: () => navigate("/", { replace: true }) })
    }

    return (
        <Card className="w-full max-w-sm">
            <CardHeader className="items-center text-center">
                <Logo className="mb-3 h-12 w-12" />
                <CardTitle className="text-xl">Sign in</CardTitle>
            </CardHeader>
            <CardContent>
                {passwordChanged && (
                    <p className="mb-4 rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400">
                        Password updated. Sign in with your new password.
                    </p>
                )}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col gap-4"
                    noValidate
                >
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            placeholder="admin@example.com"
                            aria-invalid={!!errors.email}
                            {...register("email")}
                        />
                        {errors.email && (
                            <p className="text-sm text-destructive">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            aria-invalid={!!errors.password}
                            {...register("password")}
                        />
                        {errors.password && (
                            <p className="text-sm text-destructive">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {login.isError && (
                        <p
                            role="alert"
                            className="text-sm text-destructive"
                        >
                            {loginErrorMessage(login.error)}
                        </p>
                    )}

                    <Button type="submit" disabled={login.isPending} className="w-full">
                        {login.isPending && <Loader2 className="animate-spin" />}
                        Sign in
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
