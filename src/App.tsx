import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { BanksTab } from "./components/BanksTab";
import { HolidaysTab } from "./components/HolidaysTab";
import { RatesTab } from "./components/RatesTab";
import { DddTab } from "./components/DddTab";
import { useLocalStorage } from "./hooks/useLocalStorage";
import type { ActiveTab, ThemeMode } from "./types/brasil";
import "./App.css";

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("bancos");
  const [theme, setTheme] = useLocalStorage<ThemeMode>("brasil-hub:theme", "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="main-content">
        {activeTab === "bancos" && <BanksTab />}
        {activeTab === "feriados" && <HolidaysTab />}
        {activeTab === "taxas" && <RatesTab />}
        {activeTab === "ddd" && <DddTab />}
      </main>

      <footer className="app-footer">
        <p>
          Dados públicos fornecidos sem chave pela{" "}
          <a href="https://brasilapi.com.br" target="_blank" rel="noreferrer">
            BrasilAPI
          </a>{" "}
          • Projeto de portfólio em React 19 + TypeScript.
        </p>
      </footer>
    </div>
  );
}

export default App;
