import { zodResolver } from "@hookform/resolvers/zod"
import { Dices, Loader2 } from "lucide-react"
import { useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
import { z } from "zod"

import { ConfirmDialog } from "@/components/ConfirmDialog"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"
import { useRoles } from "@/features/rbac/hooks"

import { useCreateUser } from "../hooks"

const createUserSchema = z.object({
    firstName: z.string().trim().min(1, "First name is required"),
    lastName: z.string().trim().min(1, "Last name is required"),
    email: z.email("Enter a valid email address"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(255, "Password must not exceed 255 characters"),
    roleId: z.string().min(1, "Role is required"),
})

type CreateUserFormValues = z.infer<typeof createUserSchema>

const FIELD_NAMES = ["firstName", "lastName", "email", "password", "roleId"] as const

const PASSWORD_CHARS =
    "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*"
const PASSWORD_LENGTH = 16

function generatePassword(): string {
    const bytes = new Uint32Array(PASSWORD_LENGTH)
    crypto.getRandomValues(bytes)
    return Array.from(
        bytes,
        (b) => PASSWORD_CHARS[b % PASSWORD_CHARS.length]
    ).join("")
}

export default function CreateUserPage() {
    const navigate = useNavigate()
    const createUser = useCreateUser()
    const rolesQuery = useRoles({ page: 0, size: 100 })
    const roles = (rolesQuery.data?.data ?? []).filter((r) => !r.system)
    const [showPassword, setShowPassword] = useState(false)
    const [confirmValues, setConfirmValues] =
        useState<CreateUserFormValues | null>(null)

    const {
        register,
        handleSubmit,
        control,
        setError,
        setValue,
        formState: { errors },
    } = useForm<CreateUserFormValues>({
        resolver: zodResolver(createUserSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            roleId: "",
        },
    })

    const submitUser = async (values: CreateUserFormValues) => {
        try {
            await createUser.mutateAsync(values)
            toastSuccess("User created")
            navigate("/users")
        } catch (error) {
            setConfirmValues(null)
            if (error instanceof ApiError) {
                if (
                    error.errorCode === "PLATFORM_USER_EMAIL_ALREADY_EXISTS"
                ) {
                    setError("email", { message: error.message })
                    return
                }
                if (error.errorCode === "VALIDATION_ERROR") {
                    let mapped = false
                    for (const [field, message] of Object.entries(
                        error.validationErrors ?? {}
                    )) {
                        if (
                            FIELD_NAMES.includes(
                                field as (typeof FIELD_NAMES)[number]
                            )
                        ) {
                            setError(field as keyof CreateUserFormValues, {
                                message,
                            })
                            mapped = true
                        }
                    }
                    if (mapped) return
                }
            }
            toastApiError(error, "Failed to create user.")
        }
    }

    const onSubmit = (values: CreateUserFormValues) => {
        setConfirmValues(values)
    }

    return (
        <div className="flex flex-col gap-4">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    New user
                </h1>
                <p className="text-sm text-muted-foreground">
                    Create a platform user account
                </p>
            </div>

            <Card className="max-w-xl">
                <CardHeader>
                    <CardTitle>User details</CardTitle>
                    <CardDescription>
                        The user can sign in immediately with the password you
                        set.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-4"
                        noValidate
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="firstName">First name</Label>
                                <Input
                                    id="firstName"
                                    autoComplete="given-name"
                                    aria-invalid={!!errors.firstName}
                                    {...register("firstName")}
                                />
                                {errors.firstName && (
                                    <p className="text-sm text-destructive">
                                        {errors.firstName.message}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="lastName">Last name</Label>
                                <Input
                                    id="lastName"
                                    autoComplete="family-name"
                                    aria-invalid={!!errors.lastName}
                                    {...register("lastName")}
                                />
                                {errors.lastName && (
                                    <p className="text-sm text-destructive">
                                        {errors.lastName.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                placeholder="user@example.com"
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
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="new-password"
                                    className="pr-9"
                                    aria-invalid={!!errors.password}
                                    {...register("password")}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="absolute top-1/2 right-1 -translate-y-1/2"
                                    aria-label="Generate password"
                                    title="Generate password"
                                    onClick={() => {
                                        setValue("password", generatePassword(), {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        })
                                        setShowPassword(true)
                                        toastSuccess(
                                            "Password generated — copy it before leaving this page.",
                                            { disappearAfter: 8000 }
                                        )
                                    }}
                                >
                                    <Dices />
                                </Button>
                            </div>
                            {errors.password ? (
                                <p className="text-sm text-destructive">
                                    {errors.password.message}
                                </p>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    At least 8 characters.
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="roleId">Role</Label>
                            <Controller
                                control={control}
                                name="roleId"
                                render={({ field }) => (
                                    <Select
                                        value={field.value || null}
                                        onValueChange={(value) =>
                                            field.onChange(value ?? "")
                                        }
                                    >
                                        <SelectTrigger
                                            id="roleId"
                                            className="w-full"
                                            aria-invalid={!!errors.roleId}
                                        >
                                            <SelectValue placeholder="Select a role">
                                                {(value: string) =>
                                                    roles.find(
                                                        (r) => r.id === value
                                                    )?.name ?? value
                                                }
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {roles.map((role) => (
                                                <SelectItem
                                                    key={role.id}
                                                    value={role.id}
                                                >
                                                    {role.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.roleId && (
                                <p className="text-sm text-destructive">
                                    {errors.roleId.message}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                render={<Link to="/users" />}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={createUser.isPending}
                            >
                                {createUser.isPending && (
                                    <Loader2 className="animate-spin" />
                                )}
                                Create user
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <ConfirmDialog
                open={confirmValues !== null}
                onOpenChange={(open) => {
                    if (!open) setConfirmValues(null)
                }}
                title="Create user"
                description={`An email with the sign-in credentials will be sent to ${confirmValues?.email ?? ""}.`}
                confirmLabel="Create user"
                onConfirm={() =>
                    confirmValues ? submitUser(confirmValues) : undefined
                }
            >
                {confirmValues && (
                    <div className="flex flex-col gap-3 text-sm">
                        <div className="flex flex-col gap-1">
                            <span className="text-muted-foreground">
                                Email
                            </span>
                            <span className="font-medium">
                                {confirmValues.email}
                            </span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="text-muted-foreground">
                                Password
                            </span>
                            <span className="font-mono font-medium">
                                {confirmValues.password}
                            </span>
                        </div>
                    </div>
                )}
            </ConfirmDialog>
        </div>
    )
}
