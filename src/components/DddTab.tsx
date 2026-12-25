import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { History, MapPin, PhoneCall, Search } from "lucide-react";
import { fetchDdd } from "../services/brasilApi";
import type { DddResult } from "../types/brasil";
import { getStateName } from "../utils/formatters";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { EmptyState, ErrorState, LoadingState } from "./StateFeedback";

const POPULAR_DDDS = ["11", "21", "31", "41", "51", "61", "71", "81", "85"];

export function DddTab() {
  const [dddInput, setDddInput] = useState("11");
  const [activeDdd, setActiveDdd] = useState("11");
  const [result, setResult] = useState<DddResult | null>(null);
  const [cityQuery, setCityQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useLocalStorage<string[]>("brasil-hub:ddd-history", ["11"]);

  const searchDdd = useCallback(
    async (code: string) => {
      const cleaned = code.replace(/\D/g, "").slice(0, 2);
      setActiveDdd(cleaned);
      setLoading(true);
      setError(null);
      setCityQuery("");
      try {
        const data = await fetchDdd(cleaned);
        setResult(data);
        setHistory((prev) => [cleaned, ...prev.filter((item) => item !== cleaned)].slice(0, 6));
      } catch (err) {
        setResult(null);
        setError(err instanceof Error ? err.message : "Erro ao consultar DDD.");
      } finally {
        setLoading(false);
      }
    },
    [setHistory]
  );

  useEffect(() => {
    void searchDdd("11");
  }, [searchDdd]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void searchDdd(dddInput);
  };

  const filteredCities = useMemo(() => {
    if (!result) return [];
    const normalized = cityQuery.trim().toLowerCase();
    const sorted = [...result.cities].sort((a, b) => a.localeCompare(b, "pt-BR"));
    if (!normalized) return sorted;
    return sorted.filter((city) => city.toLowerCase().includes(normalized));
  }, [result, cityQuery]);

  return (
    <section
      id="panel-ddd"
      role="tabpanel"
      aria-labelledby="tab-ddd"
      className="panel-section"
    >
      <div className="section-header">
        <div>
          <h2>Consulta de DDD</h2>
          <p className="section-subtitle">
            Descubra o estado e todas as cidades atendidas por qualquer código de área brasileiro.
          </p>
        </div>
      </div>

      <form className="ddd-form" onSubmit={handleSubmit}>
        <div className="search-field ddd-input-wrap">
          <PhoneCall size={18} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={dddInput}
            onChange={(e) => setDddInput(e.target.value.replace(/\D/g, "").slice(0, 2))}
            placeholder="Digite o DDD (ex.: 11)"
            aria-label="Código DDD"
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Consultar DDD
        </button>
      </form>

      <div className="chips-group">
        <span className="chips-label">Populares:</span>
        {POPULAR_DDDS.map((code) => (
          <button
            key={code}
            type="button"
            className={`chip-btn ${activeDdd === code ? "is-active" : ""}`}
            onClick={() => {
              setDddInput(code);
              void searchDdd(code);
            }}
          >
            DDD {code}
          </button>
        ))}
      </div>

      {history.length > 0 && (
        <div className="chips-group">
          <span className="chips-label">
            <History size={14} aria-hidden="true" /> Recentes:
          </span>
          {history.map((code) => (
            <button
              key={code}
              type="button"
              className="chip-btn chip-subtle"
              onClick={() => {
                setDddInput(code);
                void searchDdd(code);
              }}
            >
              {code}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <LoadingState message={`Consultando municípios do DDD ${activeDdd}...`} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void searchDdd(activeDdd || dddInput)} />
      ) : result ? (
        <div className="ddd-result">
          <div className="highlight-banner">
            <div className="highlight-icon">
              <MapPin size={22} aria-hidden="true" />
            </div>
            <div className="highlight-content">
              <span className="highlight-eyebrow">DDD {activeDdd}</span>
              <h3>
                {getStateName(result.state)} ({result.state})
              </h3>
              <p>{result.cities.length} municípios atendidos nesta região.</p>
            </div>
          </div>

          <div className="toolbar">
            <div className="search-field">
              <Search size={18} className="search-icon" aria-hidden="true" />
              <input
                type="search"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder="Filtrar cidade nesta lista..."
                aria-label="Filtrar cidades do DDD"
              />
            </div>
          </div>

          {filteredCities.length === 0 ? (
            <EmptyState
              title="Nenhuma cidade corresponde à busca"
              description="Tente outro termo para filtrar os municípios deste DDD."
              actionLabel="Limpar filtro"
              onAction={() => setCityQuery("")}
            />
          ) : (
            <ul className="cities-grid" aria-label={`Cidades do DDD ${activeDdd}`}>
              {filteredCities.map((city) => (
                <li key={city} className="city-pill">
                  {city}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </section>
  );
}
