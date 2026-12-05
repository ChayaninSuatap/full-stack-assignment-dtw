import type { Metadata } from "next";
import type { FC } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "./_components/LoginForm";

export const metadata: Metadata = { title: "Login" };

const LoginPage: FC = () => {
  return (
    <AuthLayout quote="Your digital workspace, simplified.">
      <LoginForm />
    </AuthLayout>
  );
};

export default LoginPage;
