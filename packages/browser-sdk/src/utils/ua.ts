import type { DeviceInfo } from "../types";

/** Lightweight UA parser. Good enough for analytics buckets, not for fingerprinting. */
export function parseUserAgent(ua: string): Pick<DeviceInfo, "browser" | "browserVersion" | "os" | "osVersion" | "device"> {
  const u = ua || "";
  const lower = u.toLowerCase();

  // device
  let device: DeviceInfo["device"] = "desktop";
  if (/bot|crawler|spider|crawling/i.test(u)) device = "bot";
  else if (/tablet|ipad|playbook|silk/i.test(lower) || (/(android)/i.test(lower) && !/mobile/i.test(lower)))
    device = "tablet";
  else if (/mobi|iphone|ipod|android.*mobile|windows phone/i.test(lower)) device = "mobile";

  // os
  let os = "Unknown";
  let osVersion = "";
  if (/windows nt ([\d.]+)/i.test(u)) {
    os = "Windows";
    osVersion = RegExp.$1;
  } else if (/iphone os ([\d_]+)/i.test(u) || /ipad; cpu os ([\d_]+)/i.test(u)) {
    os = "iOS";
    osVersion = RegExp.$1.replace(/_/g, ".");
  } else if (/mac os x ([\d_]+)/i.test(u)) {
    os = "macOS";
    osVersion = RegExp.$1.replace(/_/g, ".");
  } else if (/android ([\d.]+)/i.test(u)) {
    os = "Android";
    osVersion = RegExp.$1;
  } else if (/linux/i.test(u)) {
    os = "Linux";
  } else if (/cros/i.test(u)) {
    os = "ChromeOS";
  }

  // browser (order matters)
  let browser = "Unknown";
  let browserVersion = "";
  const tests: Array<[string, RegExp]> = [
    ["Edge", /edg\/([\d.]+)/i],
    ["Opera", /opr\/([\d.]+)/i],
    ["Samsung", /samsungbrowser\/([\d.]+)/i],
    ["Firefox", /firefox\/([\d.]+)/i],
    ["Chrome", /chrome\/([\d.]+)/i],
    ["Safari", /version\/([\d.]+).*safari/i],
    ["IE", /(?:msie |rv:)([\d.]+)/i],
  ];
  for (const [name, re] of tests) {
    if (re.test(u)) {
      browser = name;
      browserVersion = RegExp.$1;
      break;
    }
  }

  return { browser, browserVersion, os, osVersion, device };
}
