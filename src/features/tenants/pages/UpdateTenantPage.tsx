import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useParams } from "react-router-dom"
import { z } from "zod"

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
import { toastApiError, toastSuccess } from "@/lib/toast"

import { useTenant, useUpdateTenant } from "../hooks"

const updateTenantSchema = z.object({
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
})

type UpdateTenantFormValues = z.infer<typeof updateTenantSchema>

const FIELD_NAMES = ["name", "contactEmail", "contactPhone"] as const

export default function UpdateTenantPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const tenantQuery = useTenant(id)
  const tenant = tenantQuery.data
  const updateTenant = useUpdateTenant()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<UpdateTenantFormValues>({
    resolver: zodResolver(updateTenantSchema),
    defaultValues: {
      name: "",
      contactEmail: "",
      contactPhone: "",
    },
  })

  useEffect(() => {
    if (tenant) {
      reset({
        name: tenant.name,
        contactEmail: tenant.contactEmail,
        contactPhone: tenant.contactPhone ?? "",
      })
    }
  }, [tenant, reset])

  const submitTenant = async (values: UpdateTenantFormValues) => {
    if (!id) return

    try {
      await updateTenant.mutateAsync({
        id,
        body: {
          name: values.name,
          contactEmail: values.contactEmail,
          contactPhone: values.contactPhone.trim() || null,
        },
      })
      toastSuccess("Tenant updated")
      navigate("/tenants")
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errorCode === "VALIDATION_ERROR") {
          let mapped = false
          for (const [field, message] of Object.entries(
            error.validationErrors ?? {}
          )) {
            if (
              FIELD_NAMES.includes(field as (typeof FIELD_NAMES)[number])
            ) {
              setError(field as keyof UpdateTenantFormValues, { message })
              mapped = true
            }
          }
          if (mapped) return
        }
      }
      toastApiError(error, "Failed to update tenant.")
    }
  }

  if (tenantQuery.isPending) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="animate-spin" />
        Loading tenant…
      </div>
    )
  }

  if (tenantQuery.isError || !tenant) {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Edit tenant</h1>
        </div>
        <p role="alert" className="text-sm text-destructive">
          {tenantQuery.error instanceof ApiError
            ? tenantQuery.error.message
            : "Failed to load tenant."}
        </p>
        <div>
          <Button variant="outline" render={<Link to="/tenants" />}>
            Back to tenants
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit tenant</h1>
        <p className="text-sm text-muted-foreground">
          Update tenant profile and contact details
        </p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Tenant details</CardTitle>
          <CardDescription>
            Slug, status, and database are managed by tenant lifecycle actions.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border p-3 text-sm">
            <span className="text-muted-foreground">
              Slug: <code className="text-foreground">{tenant.slug}</code>
            </span>
            <span className="text-muted-foreground">
              Database:{" "}
              <code className="text-foreground">{tenant.databaseName}</code>
            </span>
            {tenant.status === "ACTIVE" ? (
              <Badge className="border-success/30 bg-success/10 text-success">
                Active
              </Badge>
            ) : tenant.status === "SUSPENDED" ? (
              <Badge variant="destructive">Suspended</Badge>
            ) : (
              <Badge variant="outline">Inactive</Badge>
            )}
          </div>

          <form
            onSubmit={handleSubmit(submitTenant)}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Tenant name</Label>
              <Input
                id="name"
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
                aria-invalid={!!errors.contactEmail}
                {...register("contactEmail")}
              />
              {errors.contactEmail && (
                <p className="text-sm text-destructive">
                  {errors.contactEmail.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="contactPhone">Contact phone</Label>
              <Input
                id="contactPhone"
                type="tel"
                aria-invalid={!!errors.contactPhone}
                {...register("contactPhone")}
              />
              {errors.contactPhone && (
                <p className="text-sm text-destructive">
                  {errors.contactPhone.message}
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
              <Button
                type="submit"
                disabled={updateTenant.isPending || !isDirty}
              >
                {updateTenant.isPending && <Loader2 className="animate-spin" />}
                Save changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
