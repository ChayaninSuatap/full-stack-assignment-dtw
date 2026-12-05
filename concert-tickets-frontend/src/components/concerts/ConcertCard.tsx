import type { FC } from "react";
import { User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Concert } from "@/types/concert";

interface ConcertCardProps {
  concert: Concert;
}

export const ConcertCard: FC<ConcertCardProps> = ({ concert }) => {
  const isFull = concert.availableSeats === 0;

  return (
    <article>
      <Card className="gap-6 py-6 [--card-spacing:--spacing(6)] sm:py-10 sm:[--card-spacing:--spacing(10)]">
        <CardHeader className="border-b pb-6">
          <CardTitle className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold text-cta sm:text-3xl">
              {concert.name}
            </h2>
            {isFull && <Badge variant="destructive">Full</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-base whitespace-pre-line sm:text-lg">
          {concert.description}
        </CardContent>
        <CardContent className="flex items-center gap-2 text-base sm:text-lg">
          <User className="size-5 text-muted-foreground" aria-hidden />
          <span>
            {concert.availableSeats.toLocaleString()} /{" "}
            {concert.totalSeats.toLocaleString()}
            <span className="sr-only"> seats available</span>
          </span>
        </CardContent>
      </Card>
    </article>
  );
};
