"use client";

import Link from "next/link";
import type { FC } from "react";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { loginActions } from "@/lib/stores/login-store";
import type { Role } from "@/types/role";

interface AccessLevelCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  cta: string;
  /** Remembered for the login page (button label). */
  portal: Role;
  /** Brand-blue card with a white button (the Administrator card in Figma). */
  inverted?: boolean;
}

export const AccessLevelCard: FC<AccessLevelCardProps> = ({
  icon: Icon,
  title,
  description,
  cta,
  portal,
  inverted,
}) => {
  return (
    <article className="h-full">
      <Card
        className={cn(
          "h-full gap-10 py-8 text-primary shadow-sm [--card-spacing:--spacing(6)] sm:py-10 sm:[--card-spacing:--spacing(8)] lg:py-12 lg:[--card-spacing:--spacing(10)]",
          inverted && "bg-primary text-primary-foreground ring-0",
        )}
      >
        <CardHeader className="gap-4">
          <Icon className="mb-2 size-11 sm:mb-4 sm:size-14" />
          <CardTitle className="text-3xl leading-tight font-bold">
            {title}
          </CardTitle>
          <CardDescription
            className={cn(
              "text-base text-primary/90",
              inverted && "text-primary-foreground/90",
            )}
          >
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-auto">
          <Button
            asChild
            size="lg"
            className={cn(
              "group min-h-14 w-full text-xl no-underline sm:max-w-95",
              inverted && "bg-card text-primary hover:bg-card/90",
            )}
          >
            <Link
              href="/login"
              onClick={() => loginActions.choosePortal(portal)}
            >
              {cta}
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.75" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </article>
  );
};
