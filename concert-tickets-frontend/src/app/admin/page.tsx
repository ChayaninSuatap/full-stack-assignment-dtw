import type { FC } from "react";
import type { Metadata } from "next";
import { HomePlaceholder } from "@/components/HomePlaceholder";

export const metadata: Metadata = { title: "Admin" };

const AdminHomePage: FC = () => {
  return <HomePlaceholder area="Admin" />;
};

export default AdminHomePage;
