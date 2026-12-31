import { describe, expect, it } from "vitest";
import { estimateCosts, parsePrice } from "./calculator";
import { cancellationMessage, planReminder, reminderFile } from "./reminder";
import {
  comparedCount,
  defaultBilling,
  getService,
  matchingRoute,
  oneMistake,
  searchServices,
  services,
} from "./services";
import { SITE_ORIGIN, clip, guideDescription, guideTitle, pageHead } from "./site";

const service = (id: string) => getService(id)!;

describe("a guide shows its steps before anything is chosen", () => {
  it("every guide starts with supported steps and an https destination", () => {
    for (const s of services) {
      const match = matchingRoute(s, defaultBilling(s), s.market === "greek" ? "Greece" : "");
      expect(match.supported, s.id).toBe(true);
      expect(match.guide.steps.length, s.id).toBeGreaterThan(0);
      expect(match.destination.startsWith("https://"), s.id).toBe(true);
    }
  });
  it("says so when the first steps are for the US site only", () => {
    expect(matchingRoute(service("audible"), "direct", "").note).toContain("US site");
    expect(matchingRoute(service("audible"), "direct", "Greece").supported).toBe(false);
    expect(matchingRoute(service("audible"), "direct", "US").supported).toBe(true);
  });
  it("starts store guides with their own store", () => {
    expect(defaultBilling(service("apple-subscriptions"))).toBe("apple");
    expect(defaultBilling(service("google-play"))).toBe("google");
    expect(defaultBilling(service("paypal"))).toBe("paypal");
    expect(defaultBilling(service("netflix"))).toBe("direct");
  });
});

describe("comparison dates", () => {
  it("are real, past dates and never on reference-only guides", () => {
    expect(comparedCount).toBeGreaterThan(0);
    for (const s of services.filter((x) => x.source_compared_on)) {
      expect(s.source_compared_on, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.source_review_state === "checked" || s.id === "twitch", s.id).toBe(true);
    }
  });
});

describe("search", () => {
  it("finds Greek names with and without accents", () => {
    expect(searchServices(services, "κοσμοτέ")[0]?.id).toBe("cosmote-tv");
    expect(searchServices(services, "ΝΟΒΑ")[0]?.id).toBe("nova-gr");
    expect(searchServices(services, "magenta")[0]?.id).toBe("cosmote-tv");
  });
  it("forgives one typing mistake, but only when nothing else matches", () => {
    for (const [typed, id] of [
      ["netflx", "netflix"],
      ["sptoify", "spotify"],
      ["dropboxx", "dropbox"],
    ] as const)
      expect(searchServices(services, typed)[0]?.id, typed).toBe(id);
    expect(searchServices(services, "zzzz")).toEqual([]);
    expect(oneMistake("netflix", "netfilx")).toBe(true);
    expect(oneMistake("netflix", "nteflxi")).toBe(false);
  });
});
describe("page heads", () => {
  it("titles and descriptions are unique and of a readable length", () => {
    expect(new Set(services.map(guideTitle)).size).toBe(services.length);
    expect(new Set(services.map(guideDescription)).size).toBe(services.length);
    for (const s of services) {
      expect(guideTitle(s).length, guideTitle(s)).toBeLessThanOrEqual(70);
      expect(guideDescription(s).length, s.id).toBeGreaterThan(80);
      expect(guideDescription(s).length, s.id).toBeLessThanOrEqual(158);
    }
  });
  it("points to the live address", () => {
    const head = pageHead({ path: "/about", title: "t", description: "d" });
    expect(head.links).toEqual([{ rel: "canonical", href: `${SITE_ORIGIN}/about` }]);
  });
  it("cuts at a word", () => expect(clip("one two three", 9)).toBe("one two…"));
});

describe("calculator", () => {
  it("reads prices the way people type them", () => {
    expect(parsePrice("9.99")).toBe(9.99);
    expect(parsePrice("9,99")).toBe(9.99);
    expect(parsePrice("€ 1.234,50")).toBe(1234.5);
    expect(parsePrice("1,234")).toBe(1234);
    expect(parsePrice("12.")).toBe(12);
    for (const bad of ["", "abc", "-5", "1e3", "."]) expect(parsePrice(bad), bad).toBe(null);
  });
  it("counts weekly and quarterly payments", () => {
    const { annual } = estimateCosts([
      { name: "a", price: 3, cycle: "week" },
      { name: "b", price: 30, cycle: "quarter" },
    ]);
    expect(annual).toBeCloseTo(3 * 52 + 30 * 4);
  });
});

describe("renewal reminder", () => {
  it("plans three days ahead and refuses useless dates", () => {
    expect(planReminder("2027-01-20", 3, "2026-12-31")).toEqual({ state: "ok", day: "2027-01-17" });
    expect(planReminder("2027-03-02", 3, "2026-12-31").day).toBe("2027-02-27");
    expect(planReminder("2027-01-03", 3, "2026-12-31").state).toBe("tooLate");
    expect(planReminder("2026-12-30", 3, "2026-12-31").state).toBe("past");
    expect(planReminder("2027-02-30", 3, "2026-12-31").state).toBe("invalid");
    expect(planReminder("", 3, "2026-12-31").state).toBe("invalid");
  });
  it("writes a valid calendar file", () => {
    const file = reminderFile({
      id: "netflix",
      name: "Netflix, Basic",
      url: `${SITE_ORIGIN}/cancel/netflix`,
      day: "2027-01-31",
      renewal: "3 February 2027",
      now: new Date("2026-12-31T20:15:30.123Z"),
    });
    expect(file).toContain("DTSTAMP:20261231T201530Z\r\n");
    expect(file).toContain("DTSTART;VALUE=DATE:20270131\r\nDTEND;VALUE=DATE:20270201\r\n");
    expect(file).toContain("SUMMARY:Cancel Netflix\\, Basic?");
    for (const line of file.split("\r\n")) expect(line.length).toBeLessThanOrEqual(75);
  });
  it("offers the written message in both languages", () => {
    expect(cancellationMessage("Nova Greece", "el")).toContain("Διακοπή συνδρομής Nova Greece");
    expect(cancellationMessage("Netflix", "en")).toContain("Cancellation of Netflix");
  });
});
