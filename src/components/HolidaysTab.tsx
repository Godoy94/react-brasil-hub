import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock, Sparkles } from "lucide-react";
import { fetchHolidays } from "../services/brasilApi";
import type { Holiday } from "../types/brasil";
import {
  findNextHoliday,
  formatHolidayDate,
  formatWeekday,
  getDaysUntil
} from "../utils/formatters";
import { EmptyState, ErrorState, LoadingState } from "./StateFeedback";

const AVAILABLE_YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

export function HolidaysTab() {
  const currentYear = new Date().getFullYear();
  const defaultYear = AVAILABLE_YEARS.includes(currentYear) ? currentYear : 2026;

  const [year, setYear] = useState<number>(defaultYear);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [onlyUpcoming, setOnlyUpcoming] = useState(false);

  const loadHolidays = useCallback(async (selectedYear: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHolidays(selectedYear);
      setHolidays(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar feriados nacionais.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHolidays(year);
  }, [year, loadHolidays]);

  const nextHolidayInfo = useMemo(() => findNextHoliday(holidays), [holidays]);

  const visibleHolidays = useMemo(() => {
    if (!onlyUpcoming) return holidays;
    return holidays.filter((item) => getDaysUntil(item.date) >= 0);
  }, [holidays, onlyUpcoming]);

  return (
    <section
      id="panel-feriados"
      role="tabpanel"
      aria-labelledby="tab-feriados"
      className="panel-section"
    >
      <div className="section-header">
        <div>
          <h2>Feriados Nacionais</h2>
          <p className="section-subtitle">
            Calendário oficial brasileiro com contagem regressiva para o próximo feriado.
          </p>
        </div>

        <div className="toolbar-inline">
          <label htmlFor="holiday-year" className="select-label">
            Ano:
          </label>
          <select
            id="holiday-year"
            className="select-input"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {AVAILABLE_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={onlyUpcoming}
              onChange={(e) => setOnlyUpcoming(e.target.checked)}
            />
            <span>Apenas futuros</span>
          </label>
        </div>
      </div>

      {loading ? (
        <LoadingState message={`Carregando feriados nacionais de ${year}...`} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadHolidays(year)} />
      ) : (
        <>
          {nextHolidayInfo && (
            <div className="highlight-banner" aria-label="Próximo feriado nacional">
              <div className="highlight-icon">
                <Sparkles size={22} aria-hidden="true" />
              </div>
              <div className="highlight-content">
                <span className="highlight-eyebrow">Próximo feriado em {year}</span>
                <h3>{nextHolidayInfo.holiday.name}</h3>
                <p>
                  {formatHolidayDate(nextHolidayInfo.holiday.date)} •{" "}
                  {formatWeekday(nextHolidayInfo.holiday.date)}
                </p>
              </div>
              <div className="countdown-badge">
                <Clock size={16} aria-hidden="true" />
                <span>
                  {nextHolidayInfo.daysUntil === 0
                    ? "É hoje!"
                    : nextHolidayInfo.daysUntil === 1
                      ? "Falta 1 dia"
                      : `Faltam ${nextHolidayInfo.daysUntil} dias`}
                </span>
              </div>
            </div>
          )}

          {visibleHolidays.length === 0 ? (
            <EmptyState
              title="Nenhum feriado encontrado para esse filtro"
              description={`Todos os feriados de ${year} já passaram ou não há registros para o filtro atual.`}
              actionLabel="Mostrar todos do ano"
              onAction={() => setOnlyUpcoming(false)}
            />
          ) : (
            <div className="card-grid">
              {visibleHolidays.map((holiday) => {
                const days = getDaysUntil(holiday.date);
                const isPast = days < 0;
                return (
                  <article
                    key={`${holiday.date}-${holiday.name}`}
                    className={`data-card holiday-card ${isPast ? "is-past" : ""}`}
                  >
                    <div className="card-top">
                      <span className="code-badge">
                        <CalendarDays size={13} aria-hidden="true" />
                        {formatWeekday(holiday.date)}
                      </span>
                      <span className={`status-pill ${isPast ? "pill-muted" : "pill-accent"}`}>
                        {days === 0
                          ? "Hoje"
                          : days > 0
                            ? `em ${days}d`
                            : "Encerrado"}
                      </span>
                    </div>
                    <h3>{holiday.name}</h3>
                    <p className="bank-fullname">{formatHolidayDate(holiday.date)}</p>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
