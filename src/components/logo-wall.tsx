const STACKS = ["REACT", "NEXTJS", "VUE", "SVELTE", "WEBFLOW", "SHOPIFY", "WORDPRESS", "VANILLA"];

export function LogoWall() {
  return (
    <section className="py-12 border-y border-border">
      <p className="text-[10px] font-semibold text-muted uppercase tracking-[0.2em] mb-8 text-center">
        Works with every stack
      </p>
      <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center items-center gap-x-12 gap-y-6 grayscale opacity-40">
        {STACKS.map((s) => (
          <span key={s} className="font-mono font-bold text-sm">{s}</span>
        ))}
      </div>
    </section>
  );
}
