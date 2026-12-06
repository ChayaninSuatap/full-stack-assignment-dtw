"use client";

import Link from "next/link";
import { type FC, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useStore } from "@nanostores/react";
import { toast } from "sonner";
import { Lock, Mail } from "lucide-react";
import { AuthField } from "@/components/auth/AuthField";
import { AuthForm } from "@/components/auth/AuthForm";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { FieldGroup } from "@/components/ui/field";
import { loginSchema } from "@/lib/form-schemas/login";
import { $login, loginActions } from "@/lib/stores/login-store";
import { meQuery } from "@/services/me-query";
import { loginMutation } from "../_services/login-mutation";

/** Reads the portal and the expired flag from $login. */
export const LoginForm: FC = () => {
  const queryClient = useQueryClient();
  const { portal, expired } = useStore($login);

  useEffect(() => {
    if (!expired) return;
    toast.error("Your session has expired. Please log in again.", {
      id: "session-expired",
    });
    loginActions.clearExpired();
  }, [expired]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // The guest layout leaves the page once the user is set
  const login = useMutation({
    ...loginMutation,
    onSuccess: ({ user }) => {
      queryClient.setQueryData(meQuery.queryKey, user);
      toast.success(`Welcome back, ${user.name}`);
    },
  });
  const onSubmit = handleSubmit((values) => login.mutate(values));

  const submitLabel =
    portal === "ADMIN"
      ? "Login as Administrator"
      : portal === "USER"
        ? "Login as User"
        : "Login";

  return (
    <AuthForm title="Login" onSubmit={onSubmit}>
      <FieldGroup className="mb-8 gap-6">
        <AuthField
          label="Email"
          type="email"
          icon={Mail}
          placeholder="Enter your Email Address"
          autoComplete="email"
          error={errors.email?.message}
          required
          {...register("email")}
        />
        <AuthField
          label="Password"
          type="password"
          icon={Lock}
          placeholder="Enter your Password"
          autoComplete="current-password"
          error={errors.password?.message}
          required
          {...register("password")}
        />
      </FieldGroup>
      <SubmitButton pending={login.isPending}>
        {login.isPending ? "Logging in…" : submitLabel}
      </SubmitButton>
      {portal !== "ADMIN" && (
        <p className="mt-8 text-center text-base sm:text-xl">
          Don’t have an account?
          <Link
            href="/register"
            className="ml-2 text-primary no-underline hover:underline"
          >
            Create an account
          </Link>
        </p>
      )}
    </AuthForm>
  );
};
