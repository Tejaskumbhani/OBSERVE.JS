// Tiny ANSI helpers — zero deps. Auto-disable when not a TTY or NO_COLOR is set.
const enabled =
  !!process.stdout.isTTY &&
  process.env.NO_COLOR === undefined &&
  process.env.TERM !== "dumb";

const wrap = (open: number, close: number) => (s: string) =>
  enabled ? `\x1b[${open}m${s}\x1b[${close}m` : s;

export const c = {
  bold: wrap(1, 22),
  dim: wrap(2, 22),
  red: wrap(31, 39),
  green: wrap(32, 39),
  yellow: wrap(33, 39),
  blue: wrap(34, 39),
  cyan: wrap(36, 39),
  gray: wrap(90, 39),
};

export const sym = {
  ok: c.green("✔"),
  fail: c.red("✖"),
  warn: c.yellow("!"),
  info: c.cyan("›"),
  bullet: c.dim("•"),
};

export function log(msg: string = "") {
  process.stdout.write(msg + "\n");
}

export function step(msg: string) {
  log(`${sym.info} ${msg}`);
}

export function ok(msg: string) {
  log(`${sym.ok} ${msg}`);
}

export function warn(msg: string) {
  log(`${sym.warn} ${c.yellow(msg)}`);
}

export function fail(msg: string) {
  log(`${sym.fail} ${c.red(msg)}`);
}

export function heading(msg: string) {
  log("");
  log(c.bold(msg));
}
