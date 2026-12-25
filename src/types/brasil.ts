export interface Bank {
  ispb: string;
  name: string | null;
  code: number | null;
  fullName: string | null;
}

export interface Holiday {
  date: string;
  name: string;
  type: string;
}

export interface MacroRate {
  nome: string;
  valor: number;
}

export interface DddResult {
  state: string;
  cities: string[];
}

export type ActiveTab = "bancos" | "feriados" | "taxas" | "ddd";
export type ThemeMode = "light" | "dark";
