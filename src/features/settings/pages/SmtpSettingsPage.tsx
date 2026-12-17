import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useForm, Controller } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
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
import { Can } from "@/features/auth/hooks"

import { useMailSettings, useUpdateMailSettings } from "../hooks"

const mailSettingsSchema = z
    .object({
        enabled: z.enum(["true", "false"]),
        host: z.string(),
        port: z.string(),
        username: z.string(),
        password: z.string(),
        from: z.string(),
    })
    .superRefine((values, ctx) => {
        if (values.port !== "" && !/^\d+$/.test(values.port)) {
            ctx.addIssue({
                code: "custom",
                path: ["port"],
                message: "Port must be a number",
            })
        } else if (values.port !== "") {
            const port = Number(values.port)
            if (port < 1 || port > 65535) {
                ctx.addIssue({
                    code: "custom",
                    path: ["port"],
                    message: "Port must be between 1 and 65535",
                })
            }
        }
        if (values.enabled === "true") {
            if (!values.host.trim()) {
                ctx.addIssue({
                    code: "custom",
                    path: ["host"],
                    message: "SMTP host is required when mail is enabled",
                })
            }
            if (!values.from.trim()) {
                ctx.addIssue({
                    code: "custom",
                    path: ["from"],
                    message: "Sender address is required when mail is enabled",
                })
            }
        }
    })

type MailSettingsFormValues = z.infer<typeof mailSettingsSchema>

const EMPTY_VALUES: MailSettingsFormValues = {
    enabled: "false",
    host: "",
    port: "",
    username: "",
    password: "",
    from: "",
}

export default function SmtpSettingsPage() {
    const mailQuery = useMailSettings()
    const updateMail = useUpdateMailSettings()

    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isDirty },
    } = useForm<MailSettingsFormValues>({
        resolver: zodResolver(mailSettingsSchema),
        defaultValues: EMPTY_VALUES,
        values: mailQuery.data
            ? {
                  enabled: mailQuery.data.enabled ? "true" : "false",
                  host: mailQuery.data.host ?? "",
                  port: mailQuery.data.port?.toString() ?? "",
                  username: mailQuery.data.username ?? "",
                  password: "",
                  from: mailQuery.data.from ?? "",
              }
            : undefined,
    })

    const onSubmit = (values: MailSettingsFormValues) => {
        updateMail.mutate(
            {
                enabled: values.enabled === "true",
                host: values.host.trim() || null,
                port: values.port === "" ? null : Number(values.port),
                username: values.username.trim() || null,
                ...(values.password !== "" ? { password: values.password } : {}),
                from: values.from.trim() || null,
            },
            {
                onSuccess: () => {
                    toast.success("Mail settings saved")
                },
                onError: (error) =>
                    toast.error(
                        error instanceof ApiError
                            ? error.message
                            : "Failed to save mail settings."
                    ),
            }
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">SMTP</h1>
                <p className="text-sm text-muted-foreground">
                    Outbound email server used for notifications and password
                    resets
                </p>
            </div>

            <Can permission="platform_setting:read">
                <Card className="max-w-xl">
                    <CardHeader>
                        <CardTitle>Mail settings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {mailQuery.isPending ? (
                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Loader2 className="size-4 animate-spin" />
                                Loading mail settings…
                            </p>
                        ) : mailQuery.isError ? (
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {mailQuery.error instanceof ApiError
                                    ? mailQuery.error.message
                                    : "Failed to load mail settings."}
                            </p>
                        ) : (
                            <form
                                onSubmit={handleSubmit(onSubmit)}
                                className="flex flex-col gap-4"
                                noValidate
                            >
                                <div className="flex flex-col gap-1.5">
                                    <Label>Status</Label>
                                    <Controller
                                        control={control}
                                        name="enabled"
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
                                                            value === "true"
                                                                ? "Enabled"
                                                                : "Disabled"
                                                        }
                                                    </SelectValue>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="true">
                                                        Enabled
                                                    </SelectItem>
                                                    <SelectItem value="false">
                                                        Disabled
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="host">SMTP host</Label>
                                        <Input
                                            id="host"
                                            placeholder="smtp.gmail.com"
                                            aria-invalid={!!errors.host}
                                            {...register("host")}
                                        />
                                        {errors.host && (
                                            <p className="text-sm text-destructive">
                                                {errors.host.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="port">Port</Label>
                                        <Input
                                            id="port"
                                            inputMode="numeric"
                                            placeholder="587"
                                            aria-invalid={!!errors.port}
                                            {...register("port")}
                                        />
                                        {errors.port ? (
                                            <p className="text-sm text-destructive">
                                                {errors.port.message}
                                            </p>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">
                                                587 for STARTTLS, 465 for SSL
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="username">Username</Label>
                                    <Input
                                        id="username"
                                        autoComplete="off"
                                        placeholder="user@example.com"
                                        {...register("username")}
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        autoComplete="new-password"
                                        placeholder={
                                            mailQuery.data?.passwordConfigured
                                                ? "•••••••• (leave blank to keep current)"
                                                : "SMTP password"
                                        }
                                        {...register("password")}
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="from">From address</Label>
                                    <Input
                                        id="from"
                                        type="email"
                                        placeholder="noreply@example.com"
                                        aria-invalid={!!errors.from}
                                        {...register("from")}
                                    />
                                    {errors.from && (
                                        <p className="text-sm text-destructive">
                                            {errors.from.message}
                                        </p>
                                    )}
                                </div>

                                <Can permission="platform_setting:update">
                                    <div className="flex justify-end pt-2">
                                        <Button
                                            type="submit"
                                            disabled={
                                                updateMail.isPending ||
                                                !isDirty
                                            }
                                        >
                                            {updateMail.isPending && (
                                                <Loader2 className="animate-spin" />
                                            )}
                                            Save changes
                                        </Button>
                                    </div>
                                </Can>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </Can>
        </div>
    )
}
