import type { FC, PropsWithChildren } from "react";
import { User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Concert } from "@/types/concert";
import styles from "./ConcertCard.module.css";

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
      <Card className={styles.card}>
        <CardHeader className={styles.header}>
          <CardTitle>
            <h2 className={styles.title}>{concert.name}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className={styles.description}>
          {concert.description}
        </CardContent>
        <CardContent className={styles.footer}>
          <p className={styles.seats}>
            <User className={styles.seatsIcon} aria-hidden />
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
