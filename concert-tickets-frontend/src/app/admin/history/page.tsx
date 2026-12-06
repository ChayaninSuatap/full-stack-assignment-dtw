import type { FC } from "react";
import type { Metadata } from "next";
import { AuditTable } from "./_components/AuditTable";

export const metadata: Metadata = { title: "History" };

const AdminHistoryPage: FC = () => {
  return (
    <>
      <h1 className="sr-only">Reservation history</h1>
      <AuditTable />
    </>
  );
};

export default AdminHistoryPage;
