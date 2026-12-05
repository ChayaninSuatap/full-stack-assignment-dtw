import type { FC } from "react";
import type { Metadata } from "next";
import { ConcertList } from "@/components/concerts/ConcertList";

export const metadata: Metadata = { title: "Home" };

const UserHomePage: FC = () => {
  return (
    <>
      <h1 className="sr-only">Concerts</h1>
      <ConcertList />
    </>
  );
};

export default UserHomePage;
