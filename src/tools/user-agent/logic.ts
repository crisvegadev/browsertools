/** User-Agent parsing: pure, string in, Parsed out. */

export type Parsed = {
  browser: { name: string; version: string };
  os: { name: string; version: string };
  device: { type: string; vendor: string; model: string };
  engine: { name: string; version: string };
};

export function parseUA(ua: string): Parsed {
  const p: Parsed = {
    browser: { name: "Unknown", version: "" },
    os: { name: "Unknown", version: "" },
    device: { type: "desktop", vendor: "", model: "" },
    engine: { name: "Unknown", version: "" },
  };

  const browsers: Array<[RegExp, string]> = [
    [/Edg\/([\d.]+)/, "Edge"],
    [/OPR\/([\d.]+)/, "Opera"],
    [/Opera\/([\d.]+)/, "Opera"],
    [/Firefox\/([\d.]+)/, "Firefox"],
    [/Chrome\/([\d.]+)/, "Chrome"],
    [/CriOS\/([\d.]+)/, "Chrome"],
    [/FxiOS\/([\d.]+)/, "Firefox"],
    [/Version\/([\d.]+).*Safari/, "Safari"],
    [/MSIE ([\d.]+)/, "Internet Explorer"],
    [/Trident.*rv:([\d.]+)/, "Internet Explorer"],
  ];
  for (const [re, name] of browsers) {
    const m = ua.match(re);
    if (m) {
      p.browser.name = name;
      p.browser.version = m[1];
      break;
    }
  }

  const oses: Array<[RegExp, string, (m: RegExpMatchArray) => string]> = [
    [/Windows NT ([\d.]+)/, "Windows", (m) => m[1]],
    [/Mac OS X ([\d._]+)/, "macOS", (m) => m[1].replace(/_/g, ".")],
    [/Android ([\d.]+)/, "Android", (m) => m[1]],
    [/iPhone OS ([\d_]+)/, "iOS", (m) => m[1].replace(/_/g, ".")],
    [/CPU OS ([\d_]+)/, "iOS", (m) => m[1].replace(/_/g, ".")],
    [/CrOS [^\s]+ ([\d.]+)/, "ChromeOS", (m) => m[1]],
    [/Linux/, "Linux", () => ""],
  ];
  for (const [re, name, ver] of oses) {
    const m = ua.match(re);
    if (m) {
      p.os.name = name;
      p.os.version = ver(m);
      break;
    }
  }

  if (/iPhone/.test(ua)) {
    p.device = { type: "mobile", vendor: "Apple", model: "iPhone" };
  } else if (/iPad/.test(ua)) {
    p.device = { type: "tablet", vendor: "Apple", model: "iPad" };
  } else if (/Android/.test(ua)) {
    p.device.type = /Mobile/.test(ua) ? "mobile" : "tablet";
    const m = ua.match(/;\s*([^;]+)\s+Build\//);
    if (m) p.device.model = m[1].trim();
  }

  const engines: Array<[RegExp, string]> = [
    // Firefox freezes "Gecko/20100101"; the engine version is the rv: token.
    [/rv:([\d.]+)\)\s*Gecko\/[\d.]+/, "Gecko"],
    [/Gecko\/[\d.]+/, "Gecko"],
    [/AppleWebKit\/([\d.]+)/, "WebKit"],
    [/Blink/, "Blink"],
    [/Trident/, "Trident"],
  ];
  for (const [re, name] of engines) {
    const m = ua.match(re);
    if (m) {
      p.engine.name = name;
      p.engine.version = m[1] ?? "";
      break;
    }
  }
  if (/Chrome\//.test(ua)) p.engine.name = "Blink";

  return p;
}
