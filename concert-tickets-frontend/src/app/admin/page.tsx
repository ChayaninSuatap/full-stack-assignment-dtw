import type { FC } from "react";
import type { Metadata } from "next";
import { ConcertTabs } from "./_components/ConcertTabs";

export const metadata: Metadata = { title: "Admin" };

const AdminHomePage: FC = () => {
  return (
    <>
      <h1 className="sr-only">Concerts</h1>
      <ConcertTabs />
    </>
  );
};

export default AdminHomePage;
