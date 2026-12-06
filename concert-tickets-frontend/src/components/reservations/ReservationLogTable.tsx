import type { FC } from "react";
import { formatDateTime } from "@/lib/format-date-time";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ReservationLog } from "@/types/reservation-log";
import styles from "./ReservationLogTable.module.css";

const actionLabel = { RESERVE: "Reserve", CANCEL: "Cancel" };

interface ReservationLogTableProps {
  logs: (ReservationLog & { userName?: string })[];
  /** Admin audit trail: add a Username column. */
  showUserName?: boolean;
}

/** Reserve / cancel history: Date time, (Username), Concert name, Action. */
export const ReservationLogTable: FC<ReservationLogTableProps> = ({
  logs,
  showUserName,
}) => {
  return (
    <div className={styles.frame}>
      <Table className={styles.table}>
        <TableHeader>
          <TableRow>
            <TableHead>Date time</TableHead>
            {showUserName && <TableHead>Username</TableHead>}
            <TableHead>Concert name</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell>
                <time dateTime={log.createdAt}>
                  {formatDateTime(log.createdAt)}
                </time>
              </TableCell>
              {showUserName && <TableCell>{log.userName}</TableCell>}
              <TableCell>{log.concertName}</TableCell>
              <TableCell>{actionLabel[log.action]}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
