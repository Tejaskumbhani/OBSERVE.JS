import { c, log } from "./utils/log.js";
import { runInit } from "./commands/init.js";
import { runVerify } from "./commands/verify.js";
import { runDoctor } from "./commands/doctor.js";

const VERSION = "0.1.0";

interface ParsedArgs {
  command: string | undefined;
  flags: Record<string, string | boolean>;
  positional: string[];
}

function parseArgs(argv: string[]): ParsedArgs {
  const [command, ...rest] = argv;
  const flags: Record<string, string | boolean> = {};
  const positional: string[] = [];
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq !== -1) {
        flags[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        const next = rest[i + 1];
        if (next && !next.startsWith("--")) {
          flags[arg.slice(2)] = next;
          i++;
        } else {
          flags[arg.slice(2)] = true;
        }
      }
    } else {
      positional.push(arg);
    }
  }
  return { command, flags, positional };
}

function printHelp() {
  log("");
  log(c.bold("observejs") + c.dim(" — Observe.js CLI"));
  log("");
  log("Usage:");
  log("  npx observejs <command> [options]");
  log("");
  log("Commands:");
  log("  init        Install + configure Observe.js in this project");
  log("  verify      Send a test event and confirm the dashboard receives it");
  log("  doctor      Diagnose an existing installation");
  log("  --version   Print version");
  log("  --help      Show this message");
  log("");
  log("Common options:");
  log("  --api-key <key>    Tracking key (skips interactive prompt)");
  log("  --api-url <url>    Override ingest base URL (default: https://observejs.lovable.app)");
  log("  --yes              Accept defaults without prompting");
  log("  --skip-install     init: don't run the install command");
  log("");
  log("Examples:");
  log("  npx observejs init");
  log("  npx observejs init --api-key pk_live_xxx --yes");
  log("  npx observejs verify");
  log("");
}

async function main(): Promise<number> {
  const { command, flags } = parseArgs(process.argv.slice(2));

  if (flags.version || command === "--version" || command === "-v") {
    log(VERSION);
    return 0;
  }
  if (!command || flags.help || command === "--help" || command === "-h") {
    printHelp();
    return command ? 0 : 1;
  }

  const cwd = process.cwd();

  switch (command) {
    case "init":
      return runInit({
        cwd,
        apiKey: typeof flags["api-key"] === "string" ? flags["api-key"] : undefined,
        yes: flags.yes === true,
        skipInstall: flags["skip-install"] === true,
      });
    case "verify":
      return runVerify({
        cwd,
        apiKey: typeof flags["api-key"] === "string" ? flags["api-key"] : undefined,
        apiUrl: typeof flags["api-url"] === "string" ? flags["api-url"] : undefined,
      });
    case "doctor":
      return runDoctor(cwd);
    default:
      log(c.red(`Unknown command: ${command}`));
      printHelp();
      return 1;
  }
}

main().then(
  (code) => process.exit(code),
  (err) => {
    log(c.red(`Unexpected error: ${(err as Error).message}`));
    process.exit(1);
  },
);
