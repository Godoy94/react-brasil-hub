import type { Holiday } from "../types/brasil";

const STATE_NAMES: Record<string, string> = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins"
};

const RATE_DESCRIPTIONS: Record<string, string> = {
  SELIC: "Taxa básica de juros da economia brasileira, definida pelo Copom/Banco Central.",
  CDI: "Certificado de Depósito Interbancário, referência para aplicações de renda fixa.",
  IPCA: "Índice Nacional de Preços ao Consumidor Amplo, indicador oficial da inflação."
};

export function formatBankCode(code: number | null): string {
  if (code === null || code === undefined) return "—";
  return String(code).padStart(3, "0");
}

export function formatPercent(value: number): string {
  return `${value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}%`;
}

export function formatCurrencyBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

export function getStateName(uf: string): string {
  return STATE_NAMES[uf.toUpperCase()] ?? uf;
}

export function getRateDescription(rateName: string): string {
  return (
    RATE_DESCRIPTIONS[rateName.toUpperCase()] ??
    "Indicador econômico oficial disponibilizado via BrasilAPI."
  );
}

export function parseIsoDateLocal(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function formatHolidayDate(isoDate: string): string {
  const date = parseIsoDateLocal(isoDate);
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

export function formatWeekday(isoDate: string): string {
  const date = parseIsoDateLocal(isoDate);
  const label = date.toLocaleDateString("pt-BR", { weekday: "long" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function getDaysUntil(isoDate: string, referenceDate: Date = new Date()): number {
  const startOfToday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const target = parseIsoDateLocal(isoDate);
  const diffMs = target.getTime() - startOfToday.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function findNextHoliday(
  holidays: Holiday[],
  referenceDate: Date = new Date()
): { holiday: Holiday; daysUntil: number } | null {
  const upcoming = holidays
    .map((holiday) => ({
      holiday,
      daysUntil: getDaysUntil(holiday.date, referenceDate)
    }))
    .filter((item) => item.daysUntil >= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  return upcoming[0] ?? null;
}
