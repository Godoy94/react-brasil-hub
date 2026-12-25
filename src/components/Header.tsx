import { Building2, CalendarDays, Globe2, Moon, PhoneCall, Sun, TrendingUp } from "lucide-react";
import type { ActiveTab, ThemeMode } from "../types/brasil";

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const TABS: { id: ActiveTab; label: string; icon: typeof Building2 }[] = [
  { id: "bancos", label: "Bancos", icon: Building2 },
  { id: "feriados", label: "Feriados Nacionais", icon: CalendarDays },
  { id: "taxas", label: "Taxas Econômicas", icon: TrendingUp },
  { id: "ddd", label: "Consulta DDD", icon: PhoneCall }
];

export function Header({ activeTab, onSelectTab, theme, onToggleTheme }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand-row">
          <div className="brand">
            <div className="brand-badge" aria-hidden="true">
              <Globe2 size={22} />
            </div>
            <div>
              <h1>Brasil Hub</h1>
              <p className="brand-subtitle">
                Central de Dados Públicos do Brasil via <strong>BrasilAPI</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            <span>{theme === "dark" ? "Claro" : "Escuro"}</span>
          </button>
        </div>

        <nav className="tabs-nav" aria-label="Seções de consulta">
          <div role="tablist" aria-label="Módulos do Brasil Hub" className="tabs-list">
            {TABS.map(({ id, label, icon: Icon }) => {
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  id={`tab-${id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${id}`}
                  className={`tab-btn ${selected ? "is-active" : ""}`}
                  onClick={() => onSelectTab(id)}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
