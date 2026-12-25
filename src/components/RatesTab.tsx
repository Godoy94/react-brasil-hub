import { useCallback, useEffect, useMemo, useState } from "react";
import { Calculator, RefreshCw, TrendingUp } from "lucide-react";
import { fetchRates } from "../services/brasilApi";
import type { MacroRate } from "../types/brasil";
import { formatCurrencyBRL, formatPercent, getRateDescription } from "../utils/formatters";
import { EmptyState, ErrorState, LoadingState } from "./StateFeedback";

export function RatesTab() {
  const [rates, setRates] = useState<MacroRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState<number>(10000);

  const loadRates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRates();
      setRates(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao consultar taxas macroeconômicas.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRates();
  }, [loadRates]);

  const cdiRate = useMemo(
    () => rates.find((item) => item.nome.toUpperCase() === "CDI")?.valor ?? null,
    [rates]
  );

  const selicRate = useMemo(
    () => rates.find((item) => item.nome.toUpperCase() === "SELIC")?.valor ?? null,
    [rates]
  );

  const baseRate = cdiRate ?? selicRate ?? 0;
  const projectedGross = amount * (1 + baseRate / 100);
  const projectedYield = projectedGross - amount;

  if (loading) {
    return <LoadingState message="Carregando taxas oficiais (Selic, CDI, IPCA)..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadRates} />;
  }

  if (rates.length === 0) {
    return (
      <EmptyState
        title="Nenhuma taxa retornada"
        description="A BrasilAPI não retornou indicadores no momento."
        actionLabel="Atualizar"
        onAction={() => void loadRates()}
      />
    );
  }

  return (
    <section
      id="panel-taxas"
      role="tabpanel"
      aria-labelledby="tab-taxas"
      className="panel-section"
    >
      <div className="section-header">
        <div>
          <h2>Taxas Macroeconômicas</h2>
          <p className="section-subtitle">
            Principais indicadores oficiais de juros e inflação do Brasil.
          </p>
        </div>

        <button type="button" className="btn btn-secondary" onClick={() => void loadRates()}>
          <RefreshCw size={16} aria-hidden="true" />
          Atualizar taxas
        </button>
      </div>

      <div className="rates-grid">
        {rates.map((rate) => (
          <article key={rate.nome} className="data-card rate-card">
            <div className="card-top">
              <span className="code-badge">{rate.nome}</span>
              <TrendingUp size={18} className="accent-icon" aria-hidden="true" />
            </div>
            <p className="rate-value">{formatPercent(rate.valor)}</p>
            <p className="rate-unit">ao ano (referência oficial)</p>
            <p className="bank-fullname">{getRateDescription(rate.nome)}</p>
          </article>
        ))}
      </div>

      {baseRate > 0 && (
        <div className="simulator-card">
          <div className="simulator-header">
            <Calculator size={20} aria-hidden="true" />
            <div>
              <h3>Simulador rápido de rendimento bruto (12 meses)</h3>
              <p className="section-subtitle">
                Baseado em 100% do {cdiRate !== null ? "CDI" : "SELIC"} atual (
                {formatPercent(baseRate)} a.a.)
              </p>
            </div>
          </div>

          <div className="simulator-controls">
            <label htmlFor="sim-amount" className="detail-label">
              Valor aplicado (R$)
            </label>
            <input
              id="sim-amount"
              type="number"
              min={100}
              step={500}
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
              className="number-input"
            />
          </div>

          <div className="simulator-results">
            <div className="sim-metric">
              <span>Rendimento estimado</span>
              <strong>{formatCurrencyBRL(projectedYield)}</strong>
            </div>
            <div className="sim-metric">
              <span>Montante final bruto</span>
              <strong>{formatCurrencyBRL(projectedGross)}</strong>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
