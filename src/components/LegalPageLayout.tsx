export default function LegalPageLayout({
  title,
  lastUpdated,
  intro,
  sections,
}: {
  title: string;
  lastUpdated: string;
  intro: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="container-page max-w-3xl py-14 text-center">
      <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2 text-sm text-slate-400">{lastUpdated}</p>
      <p className="mx-auto mt-6 max-w-2xl text-slate-600">{intro}</p>

      <div className="mt-12 space-y-10 text-left">
        {sections.map((section, index) => (
          <section
            key={index}
            className="border-t border-slate-100 pt-8 first:border-t-0 first:pt-0"
          >
            <h2 className="text-lg font-bold text-slate-900">
              {section.heading}
            </h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
