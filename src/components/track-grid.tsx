type Item = { title: string; body: string };

const DEFAULT_ITEMS: Item[] = [
  { title: "Page Views", body: "Automatic SPA routing and history state tracking." },
  { title: "Clicks & Input", body: "Every button, link, and form interaction recorded." },
  { title: "Network Fetch", body: "Trace XHR and Fetch requests with payload visibility." },
  { title: "JS Errors", body: "Captured in real-time with full breadcrumb trails." },
];

export function TrackGrid({ items = DEFAULT_ITEMS }: { items?: Item[] }) {
  return (
    <section className="py-24 bg-[#050507]">
      <div className="max-w-7xl mx-auto px-6">
        <div
          className={`grid grid-cols-2 ${items.length > 4 ? "md:grid-cols-4" : "md:grid-cols-4"} gap-px bg-border border border-border overflow-hidden rounded-xl`}
        >
          {items.map((item, i) => (
            <div key={item.title} className="bg-background p-8 hover:bg-[#0f0f12] transition-colors">
              <div className="size-10 rounded bg-primary/10 flex items-center justify-center mb-6">
                <span className="text-primary font-mono text-lg">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="font-bold mb-2">{item.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
