import type { FC } from "react";
import type { Metadata } from "next";
import { AdminStats } from "./_components/AdminStats";
import { ConcertTabs } from "./_components/ConcertTabs";

export const metadata: Metadata = { title: "Admin" };

const AdminHomePage: FC = () => {
  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      <h1 className="sr-only">Concerts</h1>
      <AdminStats />
      <ConcertTabs />
    </div>
  );
};

export default AdminHomePage;
