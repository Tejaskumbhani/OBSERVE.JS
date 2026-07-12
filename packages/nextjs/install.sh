#!/usr/bin/env bash
#
# Observe.js — one-shot installer for Next.js (App Router).
# Usage:
#   curl -fsSL https://observejs.lovable.app/install/nextjs.sh | bash -s -- <YOUR_TRACKING_KEY>
#
# Or download and run:
#   bash install.sh <YOUR_TRACKING_KEY>
#
set -euo pipefail

KEY="${1:-}"
if [[ -z "$KEY" ]]; then
  echo "Usage: bash install.sh <YOUR_OBSERVE_TRACKING_KEY>"
  exit 1
fi

if [[ ! -f "package.json" ]]; then
  echo "Error: run this from the root of your Next.js project (no package.json found)."
  exit 1
fi

echo "→ Installing @observejs/nextjs + dependencies…"
if command -v pnpm >/dev/null 2>&1; then
  pnpm add @observejs/nextjs @observejs/browser @observejs/plugin-auto-track
elif command -v yarn >/dev/null 2>&1; then
  yarn add @observejs/nextjs @observejs/browser @observejs/plugin-auto-track
else
  npm install @observejs/nextjs @observejs/browser @observejs/plugin-auto-track
fi

echo "→ Writing NEXT_PUBLIC_OBSERVE_API_KEY to .env.local"
touch .env.local
if grep -q "^NEXT_PUBLIC_OBSERVE_API_KEY=" .env.local; then
  # macOS + linux compatible in-place edit
  sed -i.bak "s|^NEXT_PUBLIC_OBSERVE_API_KEY=.*|NEXT_PUBLIC_OBSERVE_API_KEY=${KEY}|" .env.local
  rm -f .env.local.bak
else
  echo "NEXT_PUBLIC_OBSERVE_API_KEY=${KEY}" >> .env.local
fi

PROVIDER_PATH="app/observe-provider.tsx"
if [[ -d "src/app" ]]; then PROVIDER_PATH="src/app/observe-provider.tsx"; fi

mkdir -p "$(dirname "$PROVIDER_PATH")"
cat > "$PROVIDER_PATH" <<'EOF'
"use client";

import { ObserveProvider as Base } from "@observejs/nextjs";

export function ObserveProvider({ children }: { children: React.ReactNode }) {
  return (
    <Base
      apiKey={process.env.NEXT_PUBLIC_OBSERVE_API_KEY!}
      apiUrl="https://observejs.lovable.app/api/public"
    >
      {children}
    </Base>
  );
}
EOF
echo "→ Wrote $PROVIDER_PATH"

cat <<EOF

✅ Observe.js installed.

Final step — wrap your root layout (app/layout.tsx):

    import { ObserveProvider } from "./observe-provider";

    export default function RootLayout({ children }) {
      return (
        <html lang="en">
          <body>
            <ObserveProvider>{children}</ObserveProvider>
          </body>
        </html>
      );
    }

Then deploy. Open https://observejs.lovable.app to watch events arrive in real time.
EOF
