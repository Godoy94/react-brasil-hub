import { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, Check, Copy, Search, Star, X } from "lucide-react";
import { fetchBanks } from "../services/brasilApi";
import type { Bank } from "../types/brasil";
import { formatBankCode } from "../utils/formatters";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { EmptyState, ErrorState, LoadingState } from "./StateFeedback";

export function BanksTab() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [onlyWithCode, setOnlyWithCode] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [favorites, setFavorites] = useLocalStorage<string[]>("brasil-hub:fav-banks", []);

  const loadBanks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBanks();
      setBanks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao consultar lista de bancos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBanks();
  }, [loadBanks]);

  const toggleFavorite = (ispb: string) => {
    setFavorites((prev) =>
      prev.includes(ispb) ? prev.filter((item) => item !== ispb) : [...prev, ispb]
    );
  };

  const filteredBanks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return banks.filter((bank) => {
      if (onlyWithCode && bank.code === null) return false;
      if (onlyFavorites && !favorites.includes(bank.ispb)) return false;
      if (!normalized) return true;
      const codeStr = bank.code !== null ? String(bank.code).padStart(3, "0") : "";
      return (
        (bank.name ?? "").toLowerCase().includes(normalized) ||
        (bank.fullName ?? "").toLowerCase().includes(normalized) ||
        bank.ispb.toLowerCase().includes(normalized) ||
        codeStr.includes(normalized) ||
        String(bank.code ?? "").includes(normalized)
      );
    });
  }, [banks, query, onlyWithCode, onlyFavorites, favorites]);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // ignore clipboard errors in unsupported environments
    }
  };

  if (loading) {
    return <LoadingState message="Carregando instituições financeiras do Brasil..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadBanks} />;
  }

  return (
    <section
      id="panel-bancos"
      role="tabpanel"
      aria-labelledby="tab-bancos"
      className="panel-section"
    >
      <div className="section-header">
        <div>
          <h2>Bancos e Instituições Financeiras</h2>
          <p className="section-subtitle">
            Pesquise por nome, código COMPE ou ISPB. Clique em uma instituição para ver detalhes.
          </p>
        </div>
        <div className="metric-pill">
          <Building2 size={16} aria-hidden="true" />
          <span>
            <strong>{filteredBanks.length}</strong> de {banks.length} instituições
          </span>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <Search size={18} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, código (ex.: 001, 260) ou ISPB..."
            aria-label="Buscar bancos por nome, código ou ISPB"
          />
        </div>

        <label className="checkbox-chip">
          <input
            type="checkbox"
            checked={onlyWithCode}
            onChange={(e) => setOnlyWithCode(e.target.checked)}
          />
          <span>Somente com código COMPE</span>
        </label>

        <label className="checkbox-chip">
          <input
            type="checkbox"
            checked={onlyFavorites}
            onChange={(e) => setOnlyFavorites(e.target.checked)}
          />
          <span>Favoritos ({favorites.length})</span>
        </label>
      </div>

      {filteredBanks.length === 0 ? (
        <EmptyState
          title="Nenhum banco encontrado"
          description="Tente limpar os filtros ou buscar por outro nome, código COMPE ou ISPB."
          actionLabel="Limpar filtros"
          onAction={() => {
            setQuery("");
            setOnlyWithCode(false);
            setOnlyFavorites(false);
          }}
        />
      ) : (
        <div className="banks-layout">
          <div className="card-grid">
            {filteredBanks.slice(0, 60).map((bank) => {
              const isFav = favorites.includes(bank.ispb);
              const isSelected = selectedBank?.ispb === bank.ispb;
              return (
                <article
                  key={bank.ispb}
                  className={`data-card bank-card ${isSelected ? "is-selected" : ""}`}
                >
                  <div className="card-top">
                    <span className="code-badge">
                      {bank.code !== null ? `COMPE ${formatBankCode(bank.code)}` : "Sem COMPE"}
                    </span>
                    <button
                      type="button"
                      className={`icon-btn ${isFav ? "is-fav" : ""}`}
                      onClick={() => toggleFavorite(bank.ispb)}
                      aria-label={
                        isFav
                          ? `Remover ${bank.name ?? bank.ispb} dos favoritos`
                          : `Favoritar ${bank.name ?? bank.ispb}`
                      }
                    >
                      <Star size={16} fill={isFav ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="bank-select-btn"
                    onClick={() => setSelectedBank(bank)}
                  >
                    <h3>{bank.name || bank.fullName || "Instituição sem nome curto"}</h3>
                    <p className="bank-fullname">{bank.fullName || "Razão social não informada"}</p>
                    <p className="bank-meta">ISPB: {bank.ispb}</p>
                  </button>
                </article>
              );
            })}
          </div>

          {selectedBank && (
            <aside className="detail-drawer" aria-label="Detalhes do banco selecionado">
              <div className="drawer-header">
                <h3>Detalhes da Instituição</h3>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setSelectedBank(null)}
                  aria-label="Fechar detalhes do banco"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="drawer-body">
                <div className="detail-item">
                  <span className="detail-label">Nome reduzido</span>
                  <strong>{selectedBank.name || "Não informado"}</strong>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Razão social</span>
                  <strong>{selectedBank.fullName || "Não informada"}</strong>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Código COMPE</span>
                  <div className="copy-row">
                    <strong>{formatBankCode(selectedBank.code)}</strong>
                    {selectedBank.code !== null && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          void handleCopy("compe", formatBankCode(selectedBank.code))
                        }
                      >
                        {copiedField === "compe" ? <Check size={14} /> : <Copy size={14} />}
                        {copiedField === "compe" ? "Copiado" : "Copiar"}
                      </button>
                    )}
                  </div>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Código ISPB</span>
                  <div className="copy-row">
                    <strong>{selectedBank.ispb}</strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void handleCopy("ispb", selectedBank.ispb)}
                    >
                      {copiedField === "ispb" ? <Check size={14} /> : <Copy size={14} />}
                      {copiedField === "ispb" ? "Copiado" : "Copiar"}
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}

      {filteredBanks.length > 60 && (
        <p className="list-footnote">
          Exibindo os primeiros 60 resultados de {filteredBanks.length}. Refine sua busca para
          encontrar uma instituição específica.
        </p>
      )}
    </section>
  );
}
