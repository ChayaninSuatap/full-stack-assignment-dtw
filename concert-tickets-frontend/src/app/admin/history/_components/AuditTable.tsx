"use client";

import type { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageLoading } from "@/components/PageLoading";
import { formatDateTime } from "@/lib/format-date-time";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { adminReservationsQuery } from "../_services/admin-reservations-query";

const actionLabel = { RESERVE: "Reserve", CANCEL: "Cancel" };

// Lines between columns too (Figma)
const HEAD = "h-12 border-r px-2 font-semibold last:border-r-0 sm:px-4";
const CELL = "border-r px-2 py-3 whitespace-normal last:border-r-0 sm:px-4";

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
  return (
    <div className="rounded-lg border border-border bg-card">
      <Table className="sm:text-base">
        <TableHeader>
          <TableRow>
            <TableHead className={HEAD}>Date time</TableHead>
            <TableHead className={HEAD}>Username</TableHead>
            <TableHead className={HEAD}>Concert name</TableHead>
            <TableHead className={HEAD}>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className={CELL}>
                <time dateTime={log.createdAt}>
                  {formatDateTime(log.createdAt)}
                </time>
              </TableCell>
              <TableCell className={CELL}>{log.userName}</TableCell>
              <TableCell className={CELL}>{log.concertName}</TableCell>
              <TableCell className={CELL}>{actionLabel[log.action]}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
