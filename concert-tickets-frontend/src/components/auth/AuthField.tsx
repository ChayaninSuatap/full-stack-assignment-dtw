"use client";

import { type ComponentProps, type FC, useId, useState } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

interface AuthFieldProps extends Omit<ComponentProps<"input">, "className"> {
  label: string;
  icon: LucideIcon;
  /** Message from react-hook-form (`errors.email?.message`). */
  error?: string;
}

/**
 * shadcn Field + InputGroup: label, leading icon, inline error and (for
 * passwords) a show/hide toggle. Spread `register("name")` into it — the ref
 * passes through as a prop (React 19).
 */
export const AuthField: FC<AuthFieldProps> = ({
  label,
  icon: Icon,
  error,
  type,
  ...input
}) => {
  const id = useId();
  const errorId = `${id}-error`;
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id} className="text-base sm:text-xl">
        {label}
      </FieldLabel>
      <InputGroup className="h-12 bg-card">
        <InputGroupInput
          id={id}
          type={isPassword && visible ? "text" : type}
          className="h-full text-base md:text-base"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...input}
        />
        <InputGroupAddon>
          <Icon className="size-5" />
        </InputGroupAddon>
        {isPassword && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-sm"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "Hide password" : "Show password"}
              aria-pressed={visible}
            >
              {visible ? (
                <Eye className="size-5" />
              ) : (
                <EyeOff className="size-5" />
              )}
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
};
