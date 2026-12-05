import type { FC } from "react";
import type { Metadata } from "next";
import { HomePlaceholder } from "@/components/HomePlaceholder";

export const metadata: Metadata = { title: "Home" };

const UserHomePage: FC = () => {
  return <HomePlaceholder area="User" />;
};

export default UserHomePage;
