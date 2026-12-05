import type { FC } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import { AdminSidebar } from "./_components/AdminSidebar";

const AdminLayout: FC<LayoutProps<"/admin">> = ({ children }) => {
  return (
    <RequireRole role="ADMIN">
      <div className="flex min-h-dvh flex-1 flex-col sm:flex-row">
        <AdminSidebar />
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-10 sm:py-12">
          <div className="mx-auto w-full max-w-(--content-max-width)">
            {children}
          </div>
        </main>
      </div>
    </RequireRole>
  );
};

export default AdminLayout;
