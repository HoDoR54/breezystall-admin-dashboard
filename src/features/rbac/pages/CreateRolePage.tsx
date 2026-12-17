import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"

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
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/types"

import type { PlatformPermission } from "../api"
import { useCreateRole, usePermissionCatalog, useRoles } from "../hooks"

const createRoleSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Role name is required")
        .max(100, "Role name must not exceed 100 characters"),
    description: z
        .string()
        .trim()
        .max(500, "Description must not exceed 500 characters"),
})

type CreateRoleFormValues = z.infer<typeof createRoleSchema>

export default function CreateRolePage() {
    const navigate = useNavigate()
    const createRole = useCreateRole()
    const catalogQuery = usePermissionCatalog({ page: 0, size: 100 })
    const rolesQuery = useRoles({ page: 0, size: 100 })

    const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())

    const permissions = useMemo(
        () => catalogQuery.data?.data ?? [],
        [catalogQuery.data]
    )
    const roles = useMemo(() => rolesQuery.data?.data ?? [], [rolesQuery.data])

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

    const total = permissions.length
    const allChecked = total > 0 && selected.size === total
    const allIndeterminate = selected.size > 0 && selected.size < total

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<CreateRoleFormValues>({
        resolver: zodResolver(createRoleSchema),
        defaultValues: { name: "", description: "" },
    })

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
        setSelected(
            checked ? new Set(permissions.map((p) => p.id)) : new Set()
        )

    const toggleResource = (group: PlatformPermission[], checked: boolean) =>
        setSelected((current) =>
            setGroupSelected(
                group.map((p) => p.id),
                checked,
                current
            )
        )

    const togglePermission = (id: string, checked: boolean) =>
        setSelected((current) => setGroupSelected([id], checked, current))

    const onSubmit = async (values: CreateRoleFormValues) => {
        const name = values.name.trim()
        if (
            roles.some(
                (role) => role.name.toLowerCase() === name.toLowerCase()
            )
        ) {
            setError("name", { message: "A role with this name already exists" })
            return
        }

        try {
            await createRole.mutateAsync({
                name,
                description: values.description || null,
                system: false,
                active: true,
                permissionIds: [...selected],
            })
            toast.success("Role created")
            navigate("/roles")
        } catch (error) {
            if (
                error instanceof ApiError &&
                error.errorCode === "VALIDATION_ERROR"
            ) {
                let mapped = false
                for (const field of ["name", "description"] as const) {
                    const message = error.validationErrors?.[field]
                    if (message) {
                        setError(field, { message })
                        mapped = true
                    }
                }
                if (mapped) return
            }
            toast.error(
                error instanceof ApiError
                    ? error.message
                    : "Failed to create role."
            )
        }
    }

    const catalogLoading = catalogQuery.isPending
    const catalogError = catalogQuery.isError

    return (
        <div className="flex flex-col gap-4">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Create role
                </h1>
                <p className="text-sm text-muted-foreground">
                    Define a platform role and the permissions it grants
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
                            The role name must be unique across the platform.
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
                    </CardContent>
                </Card>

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
                                        catalogLoading || total === 0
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
                        {catalogLoading &&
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

                        {catalogError && (
                            <p role="alert" className="px-4 py-3 text-sm text-destructive">
                                {catalogQuery.error instanceof ApiError
                                    ? catalogQuery.error.message
                                    : "Failed to load permissions."}
                            </p>
                        )}

                        {!catalogLoading &&
                            !catalogError &&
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
                                                onCheckedChange={(checked) =>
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

                <div className="flex justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        render={<Link to="/roles" />}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={createRole.isPending}>
                        {createRole.isPending && (
                            <Loader2 className="animate-spin" />
                        )}
                        Create role
                    </Button>
                </div>
            </form>
        </div>
    )
}
