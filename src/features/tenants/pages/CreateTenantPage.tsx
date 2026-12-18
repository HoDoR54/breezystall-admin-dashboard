import { zodResolver } from "@hookform/resolvers/zod"
import { Copy, Loader2 } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"
import { z } from "zod"

import { ConfirmDialog } from "@/components/ConfirmDialog"
import { Badge } from "@/components/ui/badge"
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
import { ApiError } from "@/lib/types"
import { toastApiError, toastError, toastSuccess } from "@/lib/toast"

import { useCreateTenant } from "../hooks"
import type { TenantCreatedResponse } from "../api"

const DATABASE_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/

const createTenantSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tenant name is required")
    .max(100, "Tenant name must not exceed 100 characters"),
  contactEmail: z.email("Enter a valid email address"),
  contactPhone: z
    .string()
    .trim()
    .max(255, "Contact phone must not exceed 255 characters"),
  databaseName: z
    .string()
    .trim()
    .min(1, "Database name is required")
    .max(63, "Database name must not exceed 63 characters")
    .regex(
      DATABASE_NAME_PATTERN,
      "Use letters, numbers, and underscores; start with a letter or underscore"
    ),
})

type CreateTenantFormValues = z.infer<typeof createTenantSchema>

const FIELD_NAMES = [
  "name",
  "contactEmail",
  "contactPhone",
  "databaseName",
] as const

export default function CreateTenantPage() {
  const createTenant = useCreateTenant()
  const [confirmValues, setConfirmValues] =
    useState<CreateTenantFormValues | null>(null)
  const [createdTenant, setCreatedTenant] =
    useState<TenantCreatedResponse | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateTenantFormValues>({
    resolver: zodResolver(createTenantSchema),
    defaultValues: {
      name: "",
      contactEmail: "",
      contactPhone: "",
      databaseName: "",
    },
  })

  const copyToClipboard = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      toastSuccess("Copied to clipboard")
    } catch {
      toastError("Unable to copy to clipboard")
    }
  }

  const submitTenant = async (values: CreateTenantFormValues) => {
    try {
      const tenant = await createTenant.mutateAsync({
        name: values.name,
        contactEmail: values.contactEmail,
        contactPhone: values.contactPhone.trim() || null,
        databaseName: values.databaseName,
      })
      setCreatedTenant(tenant)
      toastSuccess("Tenant created")
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errorCode === "TENANT_SLUG_ALREADY_EXISTS") {
          setError("name", { message: error.message })
          return
        }
        if (error.errorCode === "TENANT_DATABASE_ALREADY_EXISTS") {
          setError("databaseName", { message: error.message })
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
              setError(field as keyof CreateTenantFormValues, { message })
              mapped = true
            }
          }
          if (mapped) return
        }
      }
      toastApiError(error, "Failed to create tenant.")
    }
  }

  const onSubmit = (values: CreateTenantFormValues) => {
    setConfirmValues(values)
  }

  if (createdTenant) {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Tenant created
          </h1>
          <p className="text-sm text-muted-foreground">
            Save the root credentials before leaving this page.
          </p>
        </div>

        <Card className="max-w-xl">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>{createdTenant.name}</CardTitle>
                <CardDescription>
                  {createdTenant.slug} · {createdTenant.databaseName}
                </CardDescription>
              </div>
              <Badge className="border-success/30 bg-success/10 text-success">
                {createdTenant.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 rounded-lg border p-4">
              <div>
                <p className="text-sm text-muted-foreground">Root user email</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <span className="font-medium">
                    {createdTenant.rootUser.email}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(createdTenant.rootUser.email)
                    }
                  >
                    <Copy />
                    Copy
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Temporary password
                </p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <code className="rounded bg-muted px-2 py-1 text-sm">
                    {createdTenant.rootUser.temporaryPassword}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(createdTenant.rootUser.temporaryPassword)
                    }
                  >
                    <Copy />
                    Copy
                  </Button>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                This password is shown once and cannot be retrieved later.
                Share it securely with the tenant administrator.
              </p>
            </div>

            <div className="flex justify-end">
              <Button render={<Link to="/tenants" />}>
                Back to tenants
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New tenant</h1>
        <p className="text-sm text-muted-foreground">
          Create an organization workspace and provision its database
        </p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Tenant details</CardTitle>
          <CardDescription>
            A root user will be created with the contact email and a temporary
            password.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Tenant name</Label>
              <Input
                id="name"
                placeholder="Acme School"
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
              <Label htmlFor="contactEmail">Contact email</Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="admin@example.com"
                aria-invalid={!!errors.contactEmail}
                {...register("contactEmail")}
              />
              {errors.contactEmail ? (
                <p className="text-sm text-destructive">
                  {errors.contactEmail.message}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Also used as the root user&apos;s sign-in email.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="contactPhone">Contact phone</Label>
              <Input
                id="contactPhone"
                type="tel"
                placeholder="+959 123 456 789"
                aria-invalid={!!errors.contactPhone}
                {...register("contactPhone")}
              />
              {errors.contactPhone && (
                <p className="text-sm text-destructive">
                  {errors.contactPhone.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="databaseName">Database name</Label>
              <Input
                id="databaseName"
                placeholder="tenant_acme_school"
                className="font-mono"
                aria-invalid={!!errors.databaseName}
                {...register("databaseName")}
              />
              {errors.databaseName ? (
                <p className="text-sm text-destructive">
                  {errors.databaseName.message}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  PostgreSQL identifier only: letters, numbers, underscores; max
                  63 characters.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                render={<Link to="/tenants" />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createTenant.isPending}>
                {createTenant.isPending && <Loader2 className="animate-spin" />}
                Create tenant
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
        title="Create tenant"
        description="This creates the tenant database, applies migrations, and provisions a root user."
        confirmLabel="Create tenant"
        onConfirm={() =>
          confirmValues ? submitTenant(confirmValues) : undefined
        }
      >
        {confirmValues && (
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Tenant</span>
              <span className="font-medium">{confirmValues.name}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Root email</span>
              <span className="font-medium">{confirmValues.contactEmail}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Database</span>
              <span className="font-mono font-medium">
                {confirmValues.databaseName}
              </span>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  )
}
