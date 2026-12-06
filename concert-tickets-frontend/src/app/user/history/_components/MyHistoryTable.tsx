"use client";

import type { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageLoading } from "@/components/PageLoading";
import { ReservationLogTable } from "@/components/reservations/ReservationLogTable";
import { myReservationsQuery } from "../_services/my-reservations-query";

export const MyHistoryTable: FC = () => {
  const { data: logs, error } = useQuery(myReservationsQuery);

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
  return <ReservationLogTable logs={logs} />;
};
