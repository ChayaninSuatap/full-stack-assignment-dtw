import type { FC, ReactNode, SubmitEventHandler } from "react";

interface AuthFormProps {
  title: string;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  children: ReactNode;
}

/** Form shell shared by login and sign-up: width + centered title. */
export const AuthForm: FC<AuthFormProps> = ({ title, onSubmit, children }) => {
  return (
    <form className="w-full max-w-130" onSubmit={onSubmit} noValidate>
      <h1 className="mb-8 text-center text-3xl leading-tight font-bold sm:mb-10 sm:text-4xl">
        {title}
      </h1>
      {children}
    </form>
  );
};
