"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FC } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Lock, Mail, User as UserIcon } from "lucide-react";
import { AuthField } from "@/components/auth/AuthField";
import { AuthForm } from "@/components/auth/AuthForm";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { FieldGroup } from "@/components/ui/field";
import { ApiError, api } from "@/lib/api";
import { registerSchema } from "@/lib/form-schemas/register";
import { authActions } from "@/lib/stores/auth-store";
import { loginActions } from "@/lib/stores/login-store";
import { showFormError } from "@/lib/form-errors";
import { homeFor } from "@/lib/roles";
import type { User } from "@/types/user";

export const RegisterForm: FC = () => {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });
  // Stay disabled after success, while the page changes
  const pending = isSubmitting || isSubmitSuccessful;

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    try {
      // NestJS creates the account and sets the httpOnly auth cookie
      const { user } = await api<{ user: User }>("/auth/register", {
        method: "POST",
        body: { name, email, password },
      });
      authActions.setUser(user);
      loginActions.clear();
      toast.success(`Account created. Welcome, ${user.name}!`);
      router.replace(homeFor(user.role));
    } catch (error) {
      // 409: the email is taken — show it under the email field
      if (error instanceof ApiError && error.status === 409) {
        setError("email", { type: "server", message: error.message });
        return;
      }
      showFormError(error, setError);
    }
  });

  return (
    <AuthForm title="Sign Up" onSubmit={onSubmit}>
      <FieldGroup className="mb-8 gap-6">
        <AuthField
          label="Full name"
          icon={UserIcon}
          placeholder="Enter your Full Name"
          autoComplete="name"
          maxLength={100}
          error={errors.name?.message}
          required
          {...register("name")}
        />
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
          placeholder="Create a Password (min. 8 characters)"
          autoComplete="new-password"
          error={errors.password?.message}
          required
          {...register("password")}
        />
        <AuthField
          label="Confirm Password"
          type="password"
          icon={Lock}
          placeholder="Re-enter your Password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          required
          {...register("confirmPassword")}
        />
      </FieldGroup>
      <SubmitButton pending={pending}>
        {pending ? "Creating account…" : "Create an account"}
      </SubmitButton>
      <p className="mt-8 text-center text-base sm:text-xl">
        Already have an account?
        <Link
          href="/login"
          onClick={() => loginActions.choosePortal("USER")}
          className="ml-2 text-primary no-underline hover:underline"
        >
          Login
        </Link>
      </p>
    </AuthForm>
  );
};
