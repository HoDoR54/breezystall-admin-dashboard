import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { Link, useNavigate, useParams } from "react-router-dom"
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
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"

import { useRole, useRoles, useUpdateRole } from "../hooks"

const updateRoleSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Role name is required")
        .max(100, "Role name must not exceed 100 characters"),
    description: z
        .string()
        .trim()
        .max(500, "Description must not exceed 500 characters"),
    status: z.enum(["active", "inactive"]),
})

type UpdateRoleFormValues = z.infer<typeof updateRoleSchema>

export default function UpdateRolePage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const roleQuery = useRole(id)
    const role = roleQuery.data
    const updateRole = useUpdateRole()
    const rolesQuery = useRoles({ page: 0, size: 100 })
    const roles = rolesQuery.data?.data ?? []
    const [confirmValues, setConfirmValues] =
        useState<UpdateRoleFormValues | null>(null)

    const {
        register,
        handleSubmit,
        control,
        reset,
        setError,
        formState: { errors },
    } = useForm<UpdateRoleFormValues>({
        resolver: zodResolver(updateRoleSchema),
        defaultValues: { name: "", description: "", status: "active" },
    })

    useEffect(() => {
        if (role) {
            reset({
                name: role.name,
                description: role.description ?? "",
                status: role.active ? "active" : "inactive",
            })
        }
    }, [role, reset])

    const submitRole = async (values: UpdateRoleFormValues) => {
        if (!id) return
        const name = values.name.trim()
        if (
            roles.some(
                (r) =>
                    r.id !== id &&
                    r.name.toLowerCase() === name.toLowerCase()
            )
        ) {
            setError("name", { message: "A role with this name already exists" })
            setConfirmValues(null)
            return
        }

        try {
            await updateRole.mutateAsync({
                id,
                body: {
                    name,
                    description: values.description || null,
                    active: values.status === "active",
                },
            })
            toastSuccess("Role updated")
            navigate("/roles")
        } catch (error) {
            setConfirmValues(null)
            toastApiError(error, "Failed to update role.")
        }
    }

    const onSubmit = (values: UpdateRoleFormValues) => {
        setConfirmValues(values)
    }

    if (roleQuery.isPending) {
        return (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="animate-spin" />
                Loading role…
            </div>
        )
    }

    if (roleQuery.isError || !role) {
        return (
            <div className="flex flex-col gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Edit role
                    </h1>
                </div>
                <p role="alert" className="text-sm text-destructive">
                    {roleQuery.error instanceof ApiError
                        ? roleQuery.error.message
                        : "Failed to load role."}
                </p>
                <div>
                    <Button variant="outline" render={<Link to="/roles" />}>
                        Back to roles
                    </Button>
                </div>
            </div>
        )
    }

    if (role.system) {
        return (
            <div className="flex flex-col gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Edit role
                    </h1>
                </div>
                <p className="text-sm text-muted-foreground">
                    Built-in roles cannot be modified.
                </p>
                <div>
                    <Button variant="outline" render={<Link to="/roles" />}>
                        Back to roles
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Edit role
                </h1>
                <p className="text-sm text-muted-foreground">
                    Update the platform role
                </p>
            </div>

            <Card className="max-w-xl">
                <CardHeader>
                    <CardTitle>Role details</CardTitle>
                    <CardDescription>
                        Changes apply to {role.name} immediately. Permission
                        changes take effect within ~15 minutes.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-4"
                        noValidate
                    >
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="name">Role name</Label>
                            <Input
                                id="name"
                                autoComplete="off"
                                maxLength={100}
                                aria-invalid={!!errors.name}
                                {...register("name")}
                            />
                            {errors.name && (
                                <p className="text-sm text-destructive">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                rows={4}
                                aria-invalid={!!errors.description}
                                {...register("description")}
                            />
                            {errors.description && (
                                <p className="text-sm text-destructive">
                                    {errors.description.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label>Status</Label>
                            <Controller
                                control={control}
                                name="status"
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={(v) =>
                                            field.onChange(v)
                                        }
                                    >
                                        <SelectTrigger className="w-40">
                                            <SelectValue>
                                                {(value: string) =>
                                                    value === "active"
                                                        ? "Active"
                                                        : "Inactive"
                                                }
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">
                                                Active
                                            </SelectItem>
                                            <SelectItem value="inactive">
                                                Inactive
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                render={<Link to="/roles" />}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={updateRole.isPending}>
                                {updateRole.isPending && (
                                    <Loader2 className="animate-spin" />
                                )}
                                Save changes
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
                title="Update role"
                description="Review the changes before saving."
                confirmLabel="Save changes"
                onConfirm={() =>
                    confirmValues ? submitRole(confirmValues) : undefined
                }
            >
                {confirmValues && (
                    <div className="flex flex-col gap-3 text-sm">
                        <div className="flex flex-col gap-1">
                            <span className="text-muted-foreground">Name</span>
                            <span className="font-medium">
                                {confirmValues.name}
                            </span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="text-muted-foreground">
                                Description
                            </span>
                            <span className="font-medium">
                                {confirmValues.description || "—"}
                            </span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="text-muted-foreground">
                                Status
                            </span>
                            <span className="font-medium">
                                {confirmValues.status === "active"
                                    ? "Active"
                                    : "Inactive"}
                            </span>
                        </div>
                    </div>
                )}
            </ConfirmDialog>
        </div>
    )
}
