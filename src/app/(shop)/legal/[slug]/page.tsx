import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEGAL_PAGES } from "@/modules/content";
import { Breadcrumbs } from "@/shared/ui/misc";
import { cn } from "@/shared/lib/utils";

export function generateStaticParams() {
  return Object.keys(LEGAL_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = LEGAL_PAGES[slug];
  return p ? { title: p.title, description: p.intro, alternates: { canonical: `/legal/${slug}` } } : {};
}

export default async function LegalPage(props: PageProps<"/legal/[slug]">) {
  const { slug } = await props.params;
  const page = LEGAL_PAGES[slug];
  if (!page) notFound();
  return (
    <div className="container-page max-w-4xl py-5">
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: page.title }]} />
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">{page.title}</h1>
      <p className="mt-2 text-ink-600">{page.intro}</p>
      <nav className="mt-5 flex flex-wrap gap-2">
        {Object.entries(LEGAL_PAGES).map(([k, v]) => (
          <Link key={k} href={`/legal/${k}`} className={cn("chip", k === slug && "chip-active")}>
            {v.title}
          </Link>
        ))}
      </nav>
      <p className="mt-6 rounded-2xl bg-gold-50 p-4 text-sm text-ink-800">
        <b>Document provisoire.</b> Ce texte est un modèle : les identifiants de l&apos;entreprise sont fictifs et le contenu doit être complété puis validé par un juriste avant l&apos;ouverture de la boutique.
      </p>
      <div className="mt-8 space-y-7">
        {page.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-lg font-extrabold">{s.heading}</h2>
            {s.paragraphs.map((t) => (
              <p key={t} className="mt-2 text-sm leading-6 text-ink-700">
                {t}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
