import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { Link, useNavigate, useParams } from "react-router-dom"
import { z } from "zod"

import { ConfirmDialog } from "@/components/ConfirmDialog"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useHasPermission } from "@/features/auth/hooks"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"

import type { PlatformPermission } from "../api"
import {
    usePermissionCatalog,
    useRole,
    useRolePermissions,
    useRoles,
    useSyncRolePermissions,
    useUpdateRole,
} from "../hooks"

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
    const canManagePermissions = useHasPermission(
        "platform_role:manage_permissions"
    )
    const catalogQuery = usePermissionCatalog({ page: 0, size: 100 })
    const rolePermissionsQuery = useRolePermissions(id, canManagePermissions)
    const syncPermissions = useSyncRolePermissions()
    const [confirmValues, setConfirmValues] =
        useState<UpdateRoleFormValues | null>(null)
    const [selectedOverride, setSelectedOverride] = useState<
        ReadonlySet<string> | null
    >(null)

    const permissions = useMemo(
        () => catalogQuery.data?.data ?? [],
        [catalogQuery.data]
    )

    const groups = useMemo(() => {
        const byResource = new Map<string, PlatformPermission[]>()
        for (const permission of permissions) {
            const list = byResource.get(permission.resource)
            if (list) {
                list.push(permission)
            } else {
                byResource.set(permission.resource, [permission])
            }
        }
        return [...byResource.entries()].sort(([a], [b]) =>
            a.localeCompare(b)
        )
    }, [permissions])

    const initialSelected = useMemo(() => {
        if (
            !canManagePermissions ||
            !catalogQuery.isSuccess ||
            !rolePermissionsQuery.isSuccess
        ) {
            return new Set<string>()
        }
        const granted = new Set(rolePermissionsQuery.data ?? [])
        return new Set(
            permissions
                .filter((p) => granted.has(p.permission))
                .map((p) => p.id)
        )
    }, [
        canManagePermissions,
        catalogQuery.isSuccess,
        rolePermissionsQuery.isSuccess,
        rolePermissionsQuery.data,
        permissions,
    ])

    const selected = selectedOverride ?? initialSelected

    const total = permissions.length
    const allChecked = total > 0 && selected.size === total
    const allIndeterminate = selected.size > 0 && selected.size < total

    const permissionsLoading =
        canManagePermissions &&
        (catalogQuery.isPending || rolePermissionsQuery.isPending)
    const permissionsReady =
        !canManagePermissions ||
        (catalogQuery.isSuccess && rolePermissionsQuery.isSuccess)
    const permissionsError =
        catalogQuery.isError ||
        (canManagePermissions && rolePermissionsQuery.isError)

    const {
        register,
        handleSubmit,
        control,
        reset,
        setError,
        formState: { errors, isDirty },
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

    const setGroupSelected = (
        ids: string[],
        checked: boolean,
        current: ReadonlySet<string>
    ) => {
        const next = new Set(current)
        for (const id of ids) {
            if (checked) {
                next.add(id)
            } else {
                next.delete(id)
            }
        }
        return next
    }

    const toggleAll = (checked: boolean) =>
        setSelectedOverride(
            checked
                ? new Set(permissions.map((p) => p.id))
                : new Set()
        )

    const toggleResource = (group: PlatformPermission[], checked: boolean) =>
        setSelectedOverride(
            setGroupSelected(
                group.map((p) => p.id),
                checked,
                selected
            )
        )

    const togglePermission = (id: string, checked: boolean) =>
        setSelectedOverride(setGroupSelected([id], checked, selected))

    const isSubmitting = updateRole.isPending || syncPermissions.isPending

    const permissionsDirty =
        canManagePermissions &&
        permissionsReady &&
        (selected.size !== initialSelected.size ||
            [...selected].some((id) => !initialSelected.has(id)))
    const hasChanges = isDirty || permissionsDirty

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
            if (canManagePermissions) {
                await syncPermissions.mutateAsync({
                    id,
                    permissionIds: [...selected],
                })
            }
            toastSuccess("Role updated")
            navigate("/roles")
        } catch (error) {
            setConfirmValues(null)
            toastApiError(error, "Failed to update role.")
        }
    }

    const onSubmit = (values: UpdateRoleFormValues) => {
        if (!permissionsReady) return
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
                    <h1 className="text-2xl font-medium tracking-tight">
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
                    <h1 className="text-2xl font-medium tracking-tight">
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
                <h1 className="text-2xl font-medium tracking-tight">
                    Edit role
                </h1>
                <p className="text-sm text-muted-foreground">
                    Update the platform role and its permissions
                </p>
            </div>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-4"
                noValidate
            >
                <Card>
                    <CardHeader>
                        <CardTitle>Role details</CardTitle>
                        <CardDescription>
                            Changes apply to {role.name} immediately.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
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
                    </CardContent>
                </Card>

                {canManagePermissions && (
                    <Card>
                        <CardHeader className="border-b">
                            <CardTitle>Permissions</CardTitle>
                            <CardDescription>
                                {selected.size} of {total} selected. Permission
                                changes take effect within ~15 minutes.
                            </CardDescription>
                            <CardAction>
                                <label className="flex items-center gap-2 text-sm font-medium">
                                    <Checkbox
                                        checked={allChecked}
                                        indeterminate={allIndeterminate}
                                        disabled={
                                            permissionsLoading || total === 0
                                        }
                                        onCheckedChange={(checked) =>
                                            toggleAll(checked)
                                        }
                                    />
                                    Select all
                                </label>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col p-0">
                            {permissionsLoading &&
                                Array.from({ length: 6 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="flex items-center gap-3 border-t px-4 py-3 first:border-t-0"
                                    >
                                        <Skeleton className="size-4" />
                                        <Skeleton className="h-4 w-40" />
                                        <Skeleton className="ml-auto h-4 w-64" />
                                    </div>
                                ))}

                            {permissionsError && (
                                <p
                                    role="alert"
                                    className="px-4 py-3 text-sm text-destructive"
                                >
                                    {catalogQuery.error instanceof ApiError
                                        ? catalogQuery.error.message
                                        : rolePermissionsQuery.error instanceof
                                            ApiError
                                          ? rolePermissionsQuery.error.message
                                          : "Failed to load permissions."}
                                </p>
                            )}

                            {!permissionsLoading &&
                                !permissionsError &&
                                groups.map(([resource, group]) => {
                                    const ids = group.map((p) => p.id)
                                    const checkedCount = ids.filter((id) =>
                                        selected.has(id)
                                    ).length
                                    const rowChecked =
                                        checkedCount === ids.length
                                    const rowIndeterminate =
                                        checkedCount > 0 &&
                                        checkedCount < ids.length

                                    return (
                                        <div
                                            key={resource}
                                            className="grid gap-3 border-t px-4 py-3 sm:grid-cols-[220px_1fr] first:border-t-0"
                                        >
                                            <label className="flex items-start gap-2.5 text-sm font-medium">
                                                <Checkbox
                                                    className="mt-0.5"
                                                    checked={rowChecked}
                                                    indeterminate={
                                                        rowIndeterminate
                                                    }
                                                    onCheckedChange={(
                                                        checked
                                                    ) =>
                                                        toggleResource(
                                                            group,
                                                            checked
                                                        )
                                                    }
                                                />
                                                <span className="break-all">
                                                    {resource}
                                                </span>
                                            </label>
                                            <div className="flex flex-wrap gap-x-6 gap-y-2">
                                                {group.map((permission) => (
                                                    <label
                                                        key={permission.id}
                                                        className="flex items-center gap-2 text-sm"
                                                    >
                                                        <Checkbox
                                                            checked={selected.has(
                                                                permission.id
                                                            )}
                                                            onCheckedChange={(
                                                                checked
                                                            ) =>
                                                                togglePermission(
                                                                    permission.id,
                                                                    checked
                                                                )
                                                            }
                                                        />
                                                        {permission.action.replace(
                                                            /_/g,
                                                            " "
                                                        )}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )
                                })}
                        </CardContent>
                    </Card>
                )}

                <div className="flex justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        render={<Link to="/roles" />}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={
                            isSubmitting || !permissionsReady || !hasChanges
                        }
                    >
                        {isSubmitting && <Loader2 className="animate-spin" />}
                        Save changes
                    </Button>
                </div>
            </form>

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
                        {canManagePermissions && (
                            <div className="flex flex-col gap-1">
                                <span className="text-muted-foreground">
                                    Permissions
                                </span>
                                <span className="font-medium">
                                    {selected.size} of {total} selected
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </ConfirmDialog>
        </div>
    )
}
