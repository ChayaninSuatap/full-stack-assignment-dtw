import type { FC } from "react";
import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { RegisterForm } from "./_components/RegisterForm";

export const metadata: Metadata = { title: "Sign Up" };

const RegisterPage: FC = () => {
  return (
    <AuthLayout quote="Powering the tools that power the team.">
      <RegisterForm />
    </AuthLayout>
  );
};

export default RegisterPage;
