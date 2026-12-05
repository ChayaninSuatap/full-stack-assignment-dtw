import type { FC } from "react";
import type { Metadata } from "next";
import { MyHistoryTable } from "./_components/MyHistoryTable";

export const metadata: Metadata = { title: "History" };

const UserHistoryPage: FC = () => {
  return (
    <>
      <h1 className="sr-only">My reservation history</h1>
      <MyHistoryTable />
    </>
  );
};

export default UserHistoryPage;
