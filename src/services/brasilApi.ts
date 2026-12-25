import type { Bank, DddResult, Holiday, MacroRate } from "../types/brasil";

const BASE_URL = "https://brasilapi.com.br/api";

async function fetchJson<T>(url: string, notFoundMessage?: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" }
  });

  if (response.status === 404 && notFoundMessage) {
    throw new Error(notFoundMessage);
  }

  if (!response.ok) {
    throw new Error(`Falha na requisição (${response.status}). Tente novamente em instantes.`);
  }

  return (await response.json()) as T;
}

export async function fetchBanks(): Promise<Bank[]> {
  const data = await fetchJson<Bank[]>(`${BASE_URL}/banks/v1`);
  return data.filter((bank) => Boolean(bank.ispb));
}

export async function fetchHolidays(year: number): Promise<Holiday[]> {
  return fetchJson<Holiday[]>(
    `${BASE_URL}/feriados/v1/${year}`,
    `Não encontramos feriados cadastrados para o ano ${year}.`
  );
}

export async function fetchRates(): Promise<MacroRate[]> {
  return fetchJson<MacroRate[]>(`${BASE_URL}/taxas/v1`);
}

export async function fetchDdd(ddd: string): Promise<DddResult> {
  const cleaned = ddd.replace(/\D/g, "");
  if (cleaned.length !== 2) {
    throw new Error("Informe um DDD válido com 2 dígitos (ex.: 11, 21, 31).");
  }
  return fetchJson<DddResult>(
    `${BASE_URL}/ddd/v1/${cleaned}`,
    `DDD ${cleaned} não encontrado na base oficial.`
  );
}
