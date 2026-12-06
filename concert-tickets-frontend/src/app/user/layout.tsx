import type { FC } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import { Sidebar } from "@/components/nav/Sidebar";

const UserLayout: FC<LayoutProps<"/user">> = ({ children }) => {
  return (
    <RequireRole role="USER">
      <div className="flex min-h-dvh flex-1 flex-col sm:flex-row">
        <Sidebar role="USER" />
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-10 sm:py-12">
          <div className="mx-auto w-full max-w-(--content-max-width)">
            {children}
          </div>
        </main>
      </div>
    </RequireRole>
  );
};

export default UserLayout;
