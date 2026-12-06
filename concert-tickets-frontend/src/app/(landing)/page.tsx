"use client";

import type { FC } from "react";
import Link from "next/link";
import { UserCog, UserRound } from "lucide-react";
import { AccessLevelCard } from "./_components/AccessLevelCard";

const LandingPage: FC = () => {
  return (
    <>
      <header className="flex h-18 items-center border-b border-border bg-card px-6 sm:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-3 text-xl font-bold text-primary no-underline"
        >
          <span
            className="size-5.5 rounded-full bg-primary"
            aria-hidden="true"
          />
          Free Concert Tickets
        </Link>
      </header>

      <main className="mx-auto w-full max-w-(--content-max-width) flex-1 px-6 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
        <section className="mb-12 text-center" aria-labelledby="landing-title">
          <h1
            id="landing-title"
            className="mb-3 text-3xl leading-tight font-bold sm:text-4xl"
          >
            Select Access Level
          </h1>
          <p className="mx-auto max-w-xl text-base text-muted-foreground sm:text-xl">
            Free seats for every show, first come, first served. Choose how you
            want to continue.
          </p>
        </section>

        <section
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-10"
          aria-label="Access levels"
        >
          <AccessLevelCard
            icon={UserRound}
            title="User"
            description="Browse every concert — even sold-out ones — reserve one free seat per show, cancel anytime, and see your own booking history."
            cta="Enter Workspace"
            portal="USER"
          />
          <AccessLevelCard
            icon={UserCog}
            title="Administrator"
            description="Create and remove concerts, keep an eye on seat counts, and review the full reservation history of every user."
            cta="Enter Portal"
            portal="ADMIN"
            inverted
          />
        </section>

        <p className="mt-10 text-center text-muted-foreground">
          New here?{" "}
          <Link
            href="/register"
            className="font-medium text-primary no-underline hover:underline"
          >
            Create a user account
          </Link>
        </p>
      </main>
    </>
  );
};

export default LandingPage;
