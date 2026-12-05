"use client";

import type { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageLoading } from "@/components/PageLoading";
import { concertsQuery } from "@/services/concerts-query";
import { meQuery } from "@/services/me-query";
import { CancelReservationButton } from "./CancelReservationButton";
import { ConcertCard } from "./ConcertCard";
import { DeleteConcertButton } from "./DeleteConcertButton";
import { ReserveButton } from "./ReserveButton";

export const ConcertList: FC = () => {
  const { data: concerts, error } = useQuery(concertsQuery);
  const { data: me } = useQuery(meQuery);

  if (error) {
    return (
      <p role="alert" className="text-base text-destructive">
        Could not load concerts: {error.message}
      </p>
    );
  }
  if (!concerts) return <PageLoading />;
  if (concerts.length === 0) {
    return <p className="text-base text-muted-foreground">No concerts yet.</p>;
  }
  return (
    <section aria-label="Concerts" className="flex flex-col gap-6">
      {concerts.map((concert) => (
        <ConcertCard key={concert.id} concert={concert}>
          {me?.role === "USER" &&
            (concert.isReservedByMe ? (
              <CancelReservationButton concert={concert} />
            ) : (
              <ReserveButton concert={concert} />
            ))}
          {me?.role === "ADMIN" && <DeleteConcertButton concert={concert} />}
        </ConcertCard>
      ))}
    </section>
  );
};
