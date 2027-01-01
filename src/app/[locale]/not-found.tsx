import Link from "next/link";

export default function LocaleNotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start px-4 py-16 sm:px-6">
      <span className="bg-brand px-2.5 py-0.5 text-xs font-bold tracking-wider text-white uppercase">
        404
      </span>
      <h1 className="mt-4 font-serif text-3xl font-bold text-ink">
        Page Not Found · পাতাটি পাওয়া যায়নি
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
        The requested article, category, or edition page could not be found or is no longer available.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
        অনুরোধকৃত সংবাদ, বিভাগ বা সংস্করণের পাতাটি খুঁজে পাওয়া যায়নি অথবা এটি বর্তমানে প্রদর্শিত হচ্ছে না।
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          href="/bn"
          className="bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          বাংলা সংস্করণ
        </Link>
        <Link
          href="/en"
          className="border border-border-strong px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink"
        >
          English Edition
        </Link>
      </div>
    </div>
  );
}
