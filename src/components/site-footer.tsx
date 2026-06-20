import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-12 bg-[#050507]">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2">
          <span className="font-mono font-bold text-primary">OBSERVE.JS</span>
          <p className="text-xs text-muted mt-4 max-w-xs leading-relaxed">
            The observability platform for front-end engineering teams. Built for scale,
            privacy, and speed.
          </p>
          <p className="text-xs text-muted mt-6">&copy; {new Date().getFullYear()} Observe.js Inc.</p>
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest mb-4 text-foreground">Product</h4>
          <ul className="text-xs text-muted space-y-2">
            <li><Link to="/features" className="hover:text-foreground transition-colors">Features</Link></li>
            <li><Link to="/integrations" className="hover:text-foreground transition-colors">Integrations</Link></li>
            <li><Link to="/pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
            <li><Link to="/docs" className="hover:text-foreground transition-colors">Docs</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest mb-4 text-foreground">Company</h4>
          <ul className="text-xs text-muted space-y-2">
            <li><Link to="/about" className="hover:text-foreground transition-colors">About</Link></li>
            <li><Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
