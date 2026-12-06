"use client";

import type { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { Award, CircleX, User } from "lucide-react";
import { adminStatsQuery } from "@/services/admin-stats-query";
import { StatCard } from "./StatCard";

export const AdminStats: FC = () => {
  const { data: stats, error } = useQuery(adminStatsQuery);

  if (error) {
    return (
      <p role="alert" className="text-base text-destructive">
        Could not load summary: {error.message}
      </p>
    );
  }
  return (
    <section
      aria-label="Summary"
      className="grid grid-cols-3 gap-2 sm:gap-4 lg:gap-8"
    >
      <StatCard
        icon={User}
        label="Total of seats"
        value={stats?.totalSeats}
        className="bg-primary text-primary-foreground"
      />
      <StatCard
        icon={Award}
        label="Reserve"
        value={stats?.reserved}
        className="bg-success text-success-foreground"
      />
      <StatCard
        icon={CircleX}
        label="Cancel"
        value={stats?.cancelled}
        className="bg-destructive text-destructive-foreground"
      />
    </section>
  );
};
