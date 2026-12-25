/** The top of every page of the app: the light blue band of the public inner pages, with the page's one <h1>. */
export function PageBand({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-divider bg-linear-to-b from-primary-soft to-surface">
      <div aria-hidden="true" className="blueprint absolute inset-0 -z-10" />
      <div className="container-page step-in py-8 sm:py-12">
        <div>
          {eyebrow ? (
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary">{eyebrow}</p>
          ) : null}
          <h1 className="break-words text-[clamp(1.75rem,5vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.02em]">
            {title}
          </h1>
          <span aria-hidden="true" className="mt-5 block h-1 w-12 origin-left animate-draw rounded-full bg-accent" />
        </div>
        {lead ? <p className="mt-5 max-w-2xl text-muted">{lead}</p> : null}
      </div>
    </section>
  );
}
