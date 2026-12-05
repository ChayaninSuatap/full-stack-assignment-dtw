import Link from "next/link";
import type { FC, ReactNode } from "react";

interface AuthLayoutProps {
  quote: string;
  children: ReactNode;
}

/** Split screen from Figma: brand panel (left) + form (right). */
export const AuthLayout: FC<AuthLayoutProps> = ({ quote, children }) => {
  return (
    <div className="grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr] sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:grid-rows-none lg:grid-cols-2">
      <aside className="flex flex-col justify-between bg-primary px-6 py-4 text-primary-foreground sm:px-8 sm:py-10 lg:px-12 lg:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-3 text-base font-bold no-underline sm:text-2xl"
        >
          <span
            className="size-5 rounded-full bg-card sm:size-8"
            aria-hidden="true"
          />
          Free Concert Tickets
        </Link>
        <div className="hidden max-w-120 sm:block">
          <p className="mb-6 text-2xl leading-tight font-bold lg:text-3xl">
            “{quote}”
          </p>
          <p className="text-sm opacity-85">
            One free seat per concert, per person. Reserve, cancel and keep
            track of every booking in one place.
          </p>
        </div>
      </aside>
      <main className="flex items-start justify-center bg-background px-6 py-10 sm:items-center sm:px-10 sm:py-12">
        {children}
      </main>
    </div>
  );
};
