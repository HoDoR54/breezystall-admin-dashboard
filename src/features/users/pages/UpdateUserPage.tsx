import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { z } from "zod"

import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError } from "@/lib/types";
import { toastApiError, toastSuccess } from "@/lib/toast";
import { useRoles } from "@/features/rbac/hooks";

import { useUpdateUser, useUser } from "../hooks";

const updateUserSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.email("Enter a valid email address"),
  roleId: z.string().min(1, "Role is required"),
});

type UpdateUserFormValues = z.infer<typeof updateUserSchema>;

const FIELD_NAMES = ["firstName", "lastName", "email", "roleId"] as const;

export default function UpdateUserPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const userQuery = useUser(id);
  const user = userQuery.data;
  const updateUser = useUpdateUser();
  const rolesQuery = useRoles({ page: 0, size: 100 });
  const roles = (rolesQuery.data?.data ?? []).filter(
    (r) => !r.system || r.id === user?.role.id,
  );
  const [confirmValues, setConfirmValues] =
    useState<UpdateUserFormValues | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      roleId: "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        roleId: user.role.id,
      });
    }
  }, [user, reset]);

  const submitUser = async (values: UpdateUserFormValues) => {
    if (!id) return;
    try {
      await updateUser.mutateAsync({ id, body: values });
      toastSuccess("User updated");
      navigate("/users");
    } catch (error) {
      setConfirmValues(null);
      if (error instanceof ApiError) {
        if (error.errorCode === "PLATFORM_USER_EMAIL_ALREADY_EXISTS") {
          setError("email", { message: error.message });
          return;
        }
        if (error.errorCode === "VALIDATION_ERROR") {
          let mapped = false;
          for (const [field, message] of Object.entries(
            error.validationErrors ?? {},
          )) {
            if (FIELD_NAMES.includes(field as (typeof FIELD_NAMES)[number])) {
              setError(field as keyof UpdateUserFormValues, {
                message,
              });
              mapped = true;
            }
          }
          if (mapped) return;
        }
      }
      toastApiError(error, "Failed to update user.");
    }
  };

  const onSubmit = (values: UpdateUserFormValues) => {
    setConfirmValues(values);
  };

  if (userQuery.isPending) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="animate-spin" />
        Loading user…
      </div>
    );
  }

  if (userQuery.isError || !user) {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Edit user</h1>
        </div>
        <p role="alert" className="text-sm text-destructive">
          {userQuery.error instanceof ApiError
            ? userQuery.error.message
            : "Failed to load user."}
        </p>
        <div>
          <Button variant="outline" render={<Link to="/users" />}>
            Back to users
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Edit user</h1>
        <p className="text-sm text-muted-foreground">
          Update the platform user account
        </p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>User details</CardTitle>
          <CardDescription>
            Changes apply to {user.email} immediately.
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
              <Label htmlFor="roleId">Role</Label>
              <Controller
                control={control}
                name="roleId"
                render={({ field }) => (
                  <Select
                    value={field.value || null}
                    onValueChange={(value) => field.onChange(value ?? "")}
                  >
                    <SelectTrigger
                      id="roleId"
                      className="w-full"
                      aria-invalid={!!errors.roleId}
                    >
                      <SelectValue placeholder="Select a role">
                        {(value: string) =>
                          roles.find((r) => r.id === value)?.name ?? value
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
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
                disabled={updateUser.isPending || !isDirty}
              >
                {updateUser.isPending && <Loader2 className="animate-spin" />}
                Save changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmValues !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmValues(null);
        }}
        title="Update user"
        description="Review the changes before saving."
        confirmLabel="Save changes"
        onConfirm={() =>
          confirmValues ? submitUser(confirmValues) : undefined
        }
      >
        {confirmValues && (
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">
                {confirmValues.firstName} {confirmValues.lastName}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium">{confirmValues.email}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Role</span>
              <span className="font-medium">
                {roles.find((r) => r.id === confirmValues.roleId)?.name ??
                  confirmValues.roleId}
              </span>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
