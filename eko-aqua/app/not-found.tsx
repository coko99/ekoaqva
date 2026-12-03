import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <p className="text-sm font-semibold text-water">404</p>
      <h1 className="mt-2 text-3xl font-semibold">Stranica nije pronađena</h1>
      <p className="mt-3 text-ink/75">This page is not on the site.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-water">
        Eko Aqua System
      </Link>
    </div>
  );
}
