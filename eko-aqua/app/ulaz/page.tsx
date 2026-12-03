import type { Metadata } from "next";
import { GateForm } from "@/components/gate-form";

export const metadata: Metadata = {
  title: "Ulaz",
  robots: { index: false, follow: false },
};

export default function GatePage() {
  return (
    <main className="flex min-h-full items-center justify-center px-4 py-16">
      <section className="glass w-full max-w-md rounded-[1.8rem] p-8">
        <img src="/media/EA-logo.png" alt="Eko Aqua System" className="h-12 w-auto rounded-xl bg-white px-2 py-1" />
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">Ulaz na sajt</h1>
        <p className="mt-2 text-sm leading-6 text-ink/75">
          Unesite šifru da otvorite sajt. Entry code required.
        </p>
        <GateForm />
      </section>
    </main>
  );
}
