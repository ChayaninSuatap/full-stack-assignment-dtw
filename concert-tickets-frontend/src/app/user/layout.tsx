import type { FC } from "react";
import { RequireRole } from "@/components/auth/RequireRole";

const UserLayout: FC<LayoutProps<"/user">> = ({ children }) => {
  return <RequireRole role="USER">{children}</RequireRole>;
};

export default UserLayout;
