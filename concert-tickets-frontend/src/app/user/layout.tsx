import type { FC } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { RequireRole } from "@/components/auth/RequireRole";

const UserLayout: FC<LayoutProps<"/user">> = ({ children }) => {
  return (
    <RequireRole role="USER">
      <div className="mx-auto w-full max-w-(--content-max-width) px-4 py-8 sm:px-10 sm:py-12">
        <header className="mb-8 flex items-center justify-between gap-4">
          <p className="text-3xl font-bold sm:text-4xl">User</p>
          <LogoutButton />
        </header>
        <main>{children}</main>
      </div>
    </RequireRole>
  );
};

export default UserLayout;
