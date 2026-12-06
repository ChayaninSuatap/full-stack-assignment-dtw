"use client";

import type { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageLoading } from "@/components/PageLoading";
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
            <TableHead className="h-12 px-2 sm:px-4">Date time</TableHead>
            <TableHead className="h-12 px-2 sm:px-4">Username</TableHead>
            <TableHead className="h-12 px-2 sm:px-4">Concert name</TableHead>
            <TableHead className="h-12 px-2 sm:px-4">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="px-2 py-3 whitespace-normal sm:px-4">
                <time dateTime={log.createdAt}>
                  {new Date(log.createdAt).toLocaleString("en-GB")}
                </time>
              </TableCell>
              <TableCell className="px-2 py-3 whitespace-normal sm:px-4">
                {log.userName}
              </TableCell>
              <TableCell className="px-2 py-3 whitespace-normal sm:px-4">
                {log.concertName}
              </TableCell>
              <TableCell className="px-2 py-3 sm:px-4">
                {actionLabel[log.action]}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
