import type { FC } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "cn";
import { Card } from "@/components/ui/card";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  /** `undefined` while loading. */
  value?: number;
  /** Background + text color, e.g. `bg-success text-success-foreground`. */
  className: string;
}

export const StatCard: FC<StatCardProps> = ({
  icon: Icon,
  label,
  value,
  className,
}) => {
  return (
    <Card
      className={cn(
        "items-center gap-1 px-2 py-4 text-center ring-0 sm:gap-2 sm:px-4 sm:py-8",
        className,
      )}
    >
      <Icon className="size-5 sm:size-8" aria-hidden />
      <p className="text-sm leading-tight sm:text-lg">{label}</p>
      <p className="text-2xl font-medium tabular-nums sm:text-4xl lg:text-5xl">
        {value?.toLocaleString() ?? "–"}
      </p>
    </Card>
  );
};
