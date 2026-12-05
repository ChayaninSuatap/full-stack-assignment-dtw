import type { FC, PropsWithChildren } from "react";
import { User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Concert } from "@/types/concert";

interface ConcertCardProps {
  concert: Concert;
}

/** `children` = the card's action button (bottom right). */
export const ConcertCard: FC<PropsWithChildren<ConcertCardProps>> = ({
  concert,
  children,
}) => {
  return (
    <article>
      <Card className="gap-6 py-6 [--card-spacing:--spacing(6)] sm:py-10 sm:[--card-spacing:--spacing(10)]">
        <CardHeader className="border-b pb-6">
          <CardTitle>
            <h2 className="text-2xl font-semibold text-cta sm:text-3xl">
              {concert.name}
            </h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-base whitespace-pre-line sm:text-lg">
          {concert.description}
        </CardContent>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-base sm:text-lg">
            <User className="size-5 text-muted-foreground" aria-hidden />
            <span>
              {concert.totalSeats.toLocaleString()}
              <span className="sr-only"> seats</span>
            </span>
          </p>
          {children}
        </CardContent>
      </Card>
    </article>
  );
};
