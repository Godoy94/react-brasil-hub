import { describe, expect, it } from "vitest";
import {
  findNextHoliday,
  formatBankCode,
  formatCurrencyBRL,
  formatHolidayDate,
  formatPercent,
  formatWeekday,
  getDaysUntil,
  getRateDescription,
  getStateName
} from "./formatters";

describe("formatters", () => {
  it("pads bank code to 3 digits and handles null", () => {
    expect(formatBankCode(1)).toBe("001");
    expect(formatBankCode(260)).toBe("260");
    expect(formatBankCode(null)).toBe("—");
  });

  it("formats percentage in pt-BR", () => {
    expect(formatPercent(11.25)).toBe("11,25%");
    expect(formatPercent(4.5)).toBe("4,50%");
  });

  it("formats currency in BRL", () => {
    expect(formatCurrencyBRL(1000)).toContain("1.000,00");
  });

  it("resolves Brazilian state names and falls back to UF", () => {
    expect(getStateName("SP")).toBe("São Paulo");
    expect(getStateName("mg")).toBe("Minas Gerais");
    expect(getStateName("XX")).toBe("XX");
  });

  it("returns rate descriptions for known and unknown indicators", () => {
    expect(getRateDescription("Selic")).toMatch(/Banco Central/);
    expect(getRateDescription("IPCA")).toMatch(/inflação/);
    expect(getRateDescription("OUTRA")).toMatch(/BrasilAPI/);
  });

  it("formats ISO holiday date and weekday in pt-BR", () => {
    expect(formatHolidayDate("2026-12-25")).toContain("25");
    expect(formatHolidayDate("2026-12-25")).toContain("2026");
    expect(formatWeekday("2026-12-25").toLowerCase()).toContain("sexta");
  });

  it("computes days until a target date accurately", () => {
    const ref = new Date(2026, 11, 20); // 2026-12-20
    expect(getDaysUntil("2026-12-25", ref)).toBe(5);
    expect(getDaysUntil("2026-12-20", ref)).toBe(0);
    expect(getDaysUntil("2026-12-18", ref)).toBe(-2);
  });

  it("finds next upcoming holiday relative to reference date", () => {
    const holidays = [
      { date: "2026-01-01", name: "Ano Novo", type: "national" },
      { date: "2026-11-15", name: "Proclamação da República", type: "national" },
      { date: "2026-12-25", name: "Natal", type: "national" }
    ];
    const ref = new Date(2026, 10, 1); // 2026-11-01
    const next = findNextHoliday(holidays, ref);
    expect(next?.holiday.name).toBe("Proclamação da República");
    expect(next?.daysUntil).toBe(14);
  });

  it("returns null when all holidays are in the past", () => {
    const holidays = [{ date: "2025-01-01", name: "Ano Novo", type: "national" }];
    const ref = new Date(2026, 5, 1);
    expect(findNextHoliday(holidays, ref)).toBeNull();
  });
});
