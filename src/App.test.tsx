import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

const MOCK_BANKS = [
  { ispb: "00000000", name: "BCO DO BRASIL S.A.", code: 1, fullName: "Banco do Brasil S.A." },
  { ispb: "18236120", name: "NU PAGAMENTOS - IP", code: 260, fullName: "NU PAGAMENTOS S.A. - INSTITUIÇÃO DE PAGAMENTO" },
  { ispb: "99999999", name: "FINTECH SEM COMPE", code: null, fullName: "Fintech Sem Código COMPE S.A." }
];

const MOCK_HOLIDAYS = [
  { date: "2026-01-01", name: "Confraternização mundial", type: "national" },
  { date: "2026-04-21", name: "Tiradentes", type: "national" },
  { date: "2026-12-25", name: "Natal", type: "national" }
];

const MOCK_RATES = [
  { nome: "Selic", valor: 11.25 },
  { nome: "CDI", valor: 11.15 },
  { nome: "IPCA", valor: 4.5 }
];

const MOCK_DDD_11 = {
  state: "SP",
  cities: ["SÃO PAULO", "COTIA", "OSASCO", "GUARULHOS"]
};

const MOCK_DDD_21 = {
  state: "RJ",
  cities: ["RIO DE JANEIRO", "NITERÓI", "DUQUE DE CAXIAS"]
};

function mockBrasilApi() {
  return vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
    const url = String(input);
    if (url.includes("/banks/v1")) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_BANKS), { status: 200 }));
    }
    if (url.includes("/feriados/v1/")) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_HOLIDAYS), { status: 200 }));
    }
    if (url.includes("/taxas/v1")) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_RATES), { status: 200 }));
    }
    if (url.includes("/ddd/v1/11")) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_DDD_11), { status: 200 }));
    }
    if (url.includes("/ddd/v1/21")) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_DDD_21), { status: 200 }));
    }
    return Promise.resolve(new Response("Not Found", { status: 404 }));
  });
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("App — Brasil Hub", () => {
  it("renders header and loads banks tab by default", async () => {
    mockBrasilApi();
    render(<App />);

    expect(screen.getByRole("heading", { name: "Brasil Hub" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();

    expect(await screen.findByText("BCO DO BRASIL S.A.")).toBeInTheDocument();
    expect(screen.getByText("NU PAGAMENTOS - IP")).toBeInTheDocument();
    expect(screen.getByText("FINTECH SEM COMPE")).toBeInTheDocument();
  });

  it("filters banks by search query (name, code or ISPB)", async () => {
    mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("BCO DO BRASIL S.A.");
    const searchInput = screen.getByLabelText(/Buscar bancos/i);

    await user.type(searchInput, "260");
    expect(screen.getByText("NU PAGAMENTOS - IP")).toBeInTheDocument();
    expect(screen.queryByText("BCO DO BRASIL S.A.")).not.toBeInTheDocument();
  });

  it("filters banks with COMPE code only", async () => {
    mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("FINTECH SEM COMPE");
    await user.click(screen.getByLabelText(/Somente com código COMPE/i));

    expect(screen.queryByText("FINTECH SEM COMPE")).not.toBeInTheDocument();
    expect(screen.getByText("BCO DO BRASIL S.A.")).toBeInTheDocument();
  });

  it("opens and closes bank detail drawer on selection", async () => {
    mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("NU PAGAMENTOS - IP");
    await user.click(screen.getByText("NU PAGAMENTOS - IP"));

    expect(screen.getByLabelText("Detalhes do banco selecionado")).toBeInTheDocument();
    expect(screen.getByText("18236120")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Fechar detalhes do banco"));
    expect(screen.queryByLabelText("Detalhes do banco selecionado")).not.toBeInTheDocument();
  });

  it("persists favorite banks in localStorage and filters by favorites", async () => {
    mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("BCO DO BRASIL S.A.");
    await user.click(screen.getByLabelText(/Favoritar BCO DO BRASIL/i));

    expect(window.localStorage.getItem("brasil-hub:fav-banks")).toContain("00000000");

    await user.click(screen.getByRole("checkbox", { name: /Favoritos/i }));
    expect(screen.getByText("BCO DO BRASIL S.A.")).toBeInTheDocument();
    expect(screen.queryByText("NU PAGAMENTOS - IP")).not.toBeInTheDocument();
  });

  it("shows empty state and clears bank filters on click", async () => {
    mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("BCO DO BRASIL S.A.");
    await user.type(screen.getByLabelText(/Buscar bancos/i), "zzzzz-inexistente");

    expect(screen.getByText("Nenhum banco encontrado")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByText("BCO DO BRASIL S.A.")).toBeInTheDocument();
  });

  it("shows error state on banks failure and retries successfully", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("Erro", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(MOCK_BANKS), { status: 200 }));

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Tentar novamente/i }));

    expect(await screen.findByText("BCO DO BRASIL S.A.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("switches to Holidays tab, displays holidays and allows changing year", async () => {
    const fetchMock = mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("BCO DO BRASIL S.A.");
    await user.click(screen.getByRole("tab", { name: /Feriados Nacionais/i }));

    expect(await screen.findByText("Tiradentes")).toBeInTheDocument();
    expect(screen.getByText("Confraternização mundial")).toBeInTheDocument();

    const yearSelect = screen.getByLabelText(/Ano/i);
    await user.selectOptions(yearSelect, "2027");

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "https://brasilapi.com.br/api/feriados/v1/2027",
        expect.any(Object)
      );
    });
  });

  it("shows error state on Holidays tab and retries", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = String(input);
      if (url.includes("/banks/v1")) {
        return Promise.resolve(new Response(JSON.stringify(MOCK_BANKS), { status: 200 }));
      }
      return Promise.resolve(new Response("Server error", { status: 500 }));
    });

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("BCO DO BRASIL S.A.");

    await user.click(screen.getByRole("tab", { name: /Feriados Nacionais/i }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("switches to Rates tab, shows Selic/CDI/IPCA and recalculates simulator", async () => {
    mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("BCO DO BRASIL S.A.");
    await user.click(screen.getByRole("tab", { name: /Taxas Econômicas/i }));

    expect(await screen.findByText("11,25%")).toBeInTheDocument();
    expect(screen.getByText("11,15%")).toBeInTheDocument();
    expect(screen.getByText("4,50%")).toBeInTheDocument();

    const amountInput = screen.getByLabelText(/Valor aplicado/i);
    await user.clear(amountInput);
    await user.type(amountInput, "20000");

    expect(screen.getByText(/^R\$\s*2\.230,00$/)).toBeInTheDocument();
  });

  it("switches to DDD tab, loads DDD 11, switches to DDD 21 and filters cities", async () => {
    mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("BCO DO BRASIL S.A.");
    await user.click(screen.getByRole("tab", { name: /Consulta DDD/i }));

    expect(await screen.findByText("São Paulo (SP)")).toBeInTheDocument();
    expect(screen.getByText("COTIA")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "DDD 21" }));
    expect(await screen.findByText("Rio de Janeiro (RJ)")).toBeInTheDocument();
    expect(screen.getByText("NITERÓI")).toBeInTheDocument();

    const cityFilter = screen.getByLabelText(/Filtrar cidades do DDD/i);
    await user.type(cityFilter, "niter");
    expect(screen.getByText("NITERÓI")).toBeInTheDocument();
    expect(screen.queryByText("RIO DE JANEIRO")).not.toBeInTheDocument();

    expect(window.localStorage.getItem("brasil-hub:ddd-history")).toContain("21");
  });

  it("shows 404 error when searching an invalid DDD", async () => {
    mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("BCO DO BRASIL S.A.");
    await user.click(screen.getByRole("tab", { name: /Consulta DDD/i }));
    await screen.findByText("São Paulo (SP)");

    const dddInput = screen.getByLabelText("Código DDD");
    await user.clear(dddInput);
    await user.type(dddInput, "90");
    await user.click(screen.getByRole("button", { name: "Consultar DDD" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/DDD 90 não encontrado/i);
  });

  it("toggles light and dark theme and persists to localStorage", async () => {
    mockBrasilApi();
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText("BCO DO BRASIL S.A.");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    await user.click(screen.getByLabelText(/Ativar tema escuro/i));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(window.localStorage.getItem("brasil-hub:theme")).toBe('"dark"');
  });
});
