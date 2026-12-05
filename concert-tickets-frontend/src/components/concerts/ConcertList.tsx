"use client";

import { type FC, useEffect, useState } from "react";
import { PageLoading } from "@/components/PageLoading";
import { ApiError, api } from "@/lib/api";
import type { Concert } from "@/types/concert";
import { ConcertCard } from "./ConcertCard";

/** Every concert (full ones too), loaded from GET /concerts on mount. */
export const ConcertList: FC = () => {
  const [concerts, setConcerts] = useState<Concert[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    api<Concert[]>("/concerts")
      .then(setConcerts)
      .catch((error: unknown) =>
        setError(
          error instanceof ApiError ? error.message : "Something went wrong",
        ),
      );
  }, []);

  if (error) {
    return (
      <p role="alert" className="text-base text-destructive">
        Could not load concerts: {error}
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
        <ConcertCard key={concert.id} concert={concert} />
      ))}
    </section>
  );
};
