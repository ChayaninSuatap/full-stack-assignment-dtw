import type { FC } from "react";
import { RequireRole } from "@/components/auth/RequireRole";

const AdminLayout: FC<LayoutProps<"/admin">> = ({ children }) => {
  return <RequireRole role="ADMIN">{children}</RequireRole>;
};

export default AdminLayout;
