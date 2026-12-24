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
    <div className="container-page max-w-3xl py-14">
      <h1 className="text-3xl font-extrabold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-400">{lastUpdated}</p>
      <p className="mt-6 text-slate-600">{intro}</p>

      <div className="mt-8 space-y-8">
        {sections.map((section, index) => (
          <section key={index}>
            <h2 className="text-lg font-bold text-slate-900">
              {section.heading}
            </h2>
            <p className="mt-2 whitespace-pre-line text-slate-600">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
