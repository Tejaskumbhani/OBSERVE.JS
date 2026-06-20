import dashboardImg from "@/assets/dashboard-preview.jpg";

export function DashboardMockup() {
  return (
    <div className="relative group">
      <img
        src={dashboardImg}
        alt="Observe.js dashboard showing heatmap, error trends, and funnel"
        width={1440}
        height={800}
        className="w-full aspect-[16/9] object-cover bg-[#0f0f12] border border-border rounded-2xl"
      />
      <div className="absolute top-12 left-12 p-4 bg-background/90 border border-border rounded-lg shadow-xl backdrop-blur-sm max-w-xs animate-slide-up">
        <div className="flex items-center gap-2 mb-2">
          <span className="size-2 rounded-full bg-red-500"></span>
          <span className="text-xs font-mono uppercase font-bold">Uncaught TypeError</span>
        </div>
        <p className="text-xs text-muted mb-3">
          Cannot read property 'id' of undefined at userProfile.js:42
        </p>
        <div className="text-[10px] font-mono text-primary underline">View Stack Trace</div>
      </div>
      <div className="absolute bottom-12 right-12 p-4 bg-background/90 border border-border rounded-lg shadow-xl backdrop-blur-sm max-w-xs animate-slide-up hidden md:block">
        <div className="flex items-center gap-2 mb-2">
          <span className="size-2 rounded-full bg-primary"></span>
          <span className="text-xs font-mono uppercase font-bold">Funnel drop-off</span>
        </div>
        <p className="text-xs text-muted">
          Cart → Checkout converts at 42% — 18pt below baseline.
        </p>
      </div>
    </div>
  );
}
