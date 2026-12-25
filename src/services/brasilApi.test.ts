import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchBanks, fetchDdd, fetchHolidays, fetchRates } from "./brasilApi";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("brasilApi", () => {
  it("fetches and filters banks with valid ISPB", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify([
          { ispb: "00000000", name: "BCO DO BRASIL S.A.", code: 1, fullName: "Banco do Brasil S.A." },
          { ispb: "", name: "Sem ISPB", code: null, fullName: null }
        ]),
        { status: 200 }
      )
    );

    const banks = await fetchBanks();
    expect(banks).toHaveLength(1);
    expect(banks[0].name).toBe("BCO DO BRASIL S.A.");
  });

  it("throws descriptive error when banks endpoint fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("Error", { status: 500 }));
    await expect(fetchBanks()).rejects.toThrow(/500/);
  });

  it("fetches national holidays for a given year", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify([{ date: "2026-01-01", name: "Confraternização mundial", type: "national" }]),
        { status: 200 }
      )
    );

    const holidays = await fetchHolidays(2026);
    expect(holidays).toHaveLength(1);
    expect(holidays[0].name).toBe("Confraternização mundial");
  });

  it("throws 404 message when holidays year is not found", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("Not found", { status: 404 }));
    await expect(fetchHolidays(1900)).rejects.toThrow(/1900/);
  });

  it("fetches macroeconomic rates", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify([
          { nome: "Selic", valor: 11.25 },
          { nome: "CDI", valor: 11.15 }
        ]),
        { status: 200 }
      )
    );

    const rates = await fetchRates();
    expect(rates).toHaveLength(2);
    expect(rates[0].nome).toBe("Selic");
  });

  it("fetches DDD data and cleans non-digits", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ state: "SP", cities: ["SÃO PAULO", "COTIA"] }), { status: 200 })
    );

    const result = await fetchDdd("(11)");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://brasilapi.com.br/api/ddd/v1/11",
      expect.any(Object)
    );
    expect(result.state).toBe("SP");
    expect(result.cities).toContain("COTIA");
  });

  it("validates DDD length before calling API", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    await expect(fetchDdd("1")).rejects.toThrow(/2 dígitos/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns friendly message on 404 DDD", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("Not found", { status: 404 }));
    await expect(fetchDdd("90")).rejects.toThrow(/DDD 90 não encontrado/);
  });
});
