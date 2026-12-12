import Link from "next/link";
import { tracks } from "@/lib/tracks";
import { getAllErrorCases } from "@/lib/content";
import { ErrorCatalog } from "@/components/site/ErrorCatalog";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Error catalog · First Principles" };

export default function ErrorsPage() {
  const errors = getAllErrorCases();
  const withErrors = tracks.filter((t) => errors.some((e) => e.track === t.slug));

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-500">
        <Link href="/interview" className="hover:text-ink-900 dark:hover:text-white">
          Interview prep
        </Link>
        <span className="mx-2 text-ink-300 dark:text-ink-600">/</span>
        <span>Errors</span>
      </nav>
      <PageHeader eyebrow="Error catalog" title="Errors you'll meet in production">
        Every failure taught in a lesson, in one place: what you see, why it happens, the fix and how to prevent it.
        Interviewers love &quot;have you seen this?&quot;. Being able to explain the cause is what sounds senior.
      </PageHeader>
      <ErrorCatalog
        items={errors.map((e) => ({ ...e, href: `/tracks/${e.track}/${e.slug}` }))}
        tracks={withErrors.map((t) => ({ slug: t.slug, title: t.title }))}
      />
    </div>
  );
}
