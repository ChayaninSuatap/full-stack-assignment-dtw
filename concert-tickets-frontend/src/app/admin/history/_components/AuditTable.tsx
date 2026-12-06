"use client";

import type { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageLoading } from "@/components/PageLoading";
import { ReservationLogTable } from "@/components/reservations/ReservationLogTable";
import { adminReservationsQuery } from "../_services/admin-reservations-query";

export const AuditTable: FC = () => {
  const { data: logs, error } = useQuery(adminReservationsQuery);

  if (error) {
    return (
      <p role="alert" className="text-base text-destructive">
        Could not load history: {error.message}
      </p>
    );
  }
  if (!logs) return <PageLoading />;
  if (logs.length === 0) {
    return (
      <p className="text-base text-muted-foreground">No reservations yet.</p>
    );
  }
  return <ReservationLogTable logs={logs} showUserName />;
};
