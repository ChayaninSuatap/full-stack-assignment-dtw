"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FC, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useStore } from "@nanostores/react";
import { toast } from "sonner";
import { Lock, Mail } from "lucide-react";
import { AuthField } from "@/components/auth/AuthField";
import { AuthForm } from "@/components/auth/AuthForm";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { FieldGroup } from "@/components/ui/field";
import { api } from "@/lib/api";
import { loginSchema } from "@/lib/form-schemas/login";
import { authActions } from "@/lib/stores/auth-store";
import { $login, loginActions } from "@/lib/stores/login-store";
import { showFormError } from "@/lib/form-errors";
import { homeFor } from "@/lib/roles";
import type { User } from "@/types/user";

/** Reads the portal, the page to go back to and the expired flag from $login. */
export const LoginForm: FC = () => {
  const router = useRouter();
  const { portal, next, expired } = useStore($login);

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
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  // Stay disabled after success, while the page changes
  const pending = isSubmitting || isSubmitSuccessful;

  const onSubmit = handleSubmit(async (values) => {
    try {
      // NestJS sets the httpOnly auth cookies
      const { user } = await api<{ user: User }>("/auth/login", {
        method: "POST",
        body: values,
      });
      authActions.setUser(user);
      loginActions.clear();
      toast.success(`Welcome back, ${user.name}`);
      // Back to the page asked for, if it belongs to the user's role
      const home = homeFor(user.role);
      router.replace(next?.startsWith(home) ? next : home);
    } catch (error) {
      showFormError(error, setError);
    }
  });

  const submitLabel =
    portal === "ADMIN"
      ? "Login as Admin"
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
      <SubmitButton pending={pending}>
        {pending ? "Logging in…" : submitLabel}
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
