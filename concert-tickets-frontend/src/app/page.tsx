import Link from "next/link";
import styles from "./page.module.css";

const accessLevels = [
  {
    role: "user",
    title: "User",
    description:
      "Browse every concert — even sold-out ones — reserve one free seat per show, cancel anytime, and see your own booking history.",
    cta: "Enter Workspace",
    href: "/login?as=user",
    variant: "light",
  },
  {
    role: "admin",
    title: "Administrator",
    description:
      "Create and remove concerts, keep an eye on seat counts, and review the full reservation history of every user.",
    cta: "Enter Portal",
    href: "/login?as=admin",
    variant: "dark",
  },
] as const;

export default function LandingPage() {
  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true" />
          Free Concert Tickets
        </Link>
      </header>

      <main className={styles.main}>
        <section className={styles.intro} aria-labelledby="landing-title">
          <h1 id="landing-title" className={styles.title}>
            Select Access Level
          </h1>
          <p className={styles.subtitle}>
            Free seats for every show, first come, first served. Choose how
            you want to continue.
          </p>
        </section>

        <section className={styles.grid} aria-label="Access levels">
          {accessLevels.map((level) => (
            <article
              key={level.role}
              className={`${styles.card} ${styles[level.variant]}`}
            >
              {level.role === "user" ? <UserIcon /> : <AdminIcon />}
              <h2 className={styles.cardTitle}>{level.title}</h2>
              <p className={styles.cardText}>{level.description}</p>
              <Link href={level.href} className={styles.cta}>
                {level.cta}
                <ArrowIcon />
              </Link>
            </article>
          ))}
        </section>

        <p className={styles.signup}>
          New here?{" "}
          <Link href="/register" className={styles.signupLink}>
            Create a user account
          </Link>
        </p>
      </main>
    </>
  );
}

function UserIcon() {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <path d="M4 4h16v12H8l-4 4V4Z" strokeLinejoin="round" />
      <circle cx="12" cy="9" r="2.25" />
      <path d="M8.5 14c.6-1.6 1.9-2.5 3.5-2.5s2.9.9 3.5 2.5" />
    </svg>
  );
}

function AdminIcon() {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <circle cx="9" cy="7" r="3.25" />
      <path d="M3 20c0-3.3 2.7-6 6-6 1 0 1.9.2 2.7.7" />
      <circle cx="17.5" cy="17" r="2" />
      <path d="M17.5 12.5v1.5M17.5 20v1.5M13 17h1.5M20.5 17H22M14.3 13.8l1 1M19.7 19.2l1 1M14.3 20.2l1-1M19.7 14.8l1-1" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      className={styles.arrow}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
