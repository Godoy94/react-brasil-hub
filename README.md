# Brasil Hub — Central de Dados do Brasil

Aplicação web em **React 19 + TypeScript** que reúne consultas públicas brasileiras em tempo real consumindo diretamente a [**BrasilAPI**](https://brasilapi.com.br) (API pública, gratuita e sem necessidade de chave).

![Preview do Brasil Hub](docs/screenshot.png)

## Funcionalidades

- **Bancos e Instituições Financeiras** (`/api/banks/v1`): busca instantânea por nome, razão social, código COMPE ou ISPB, filtro para instituições com código COMPE, favoritos persistidos em `localStorage` e painel lateral de detalhes com cópia rápida de COMPE/ISPB.
- **Feriados Nacionais** (`/api/feriados/v1/{ano}`): seletor de ano (2024 a 2030), destaque automático com contagem regressiva para o próximo feriado nacional, dia da semana em português e filtro para exibir apenas datas futuras.
- **Taxas Macroeconômicas** (`/api/taxas/v1`): visualização das taxas oficiais (Selic, CDI e IPCA) com explicações resumidas e simulador rápido de rendimento bruto em 12 meses.
- **Consulta de DDD** (`/api/ddd/v1/{ddd}`): pesquisa por código de área com atalhos para DDDs populares, histórico recente salvo em `localStorage`, identificação do estado por extenso e filtro de municípios.
- **Experiência e Acessibilidade**: estados dedicados de carregamento, erro com botão de nova tentativa e estado vazio em todas as abas, layout responsivo e alternância de tema claro/escuro persistida.

## API Pública Consumida

- **BrasilAPI** — `https://brasilapi.com.br/api` (sem autenticação / sem chaves de API):
  - `GET /banks/v1`
  - `GET /feriados/v1/{ano}`
  - `GET /taxas/v1`
  - `GET /ddd/v1/{ddd}`

## Stack

- **React 19.3.1** + **TypeScript 7** (strict)
- **Vite 8** + **@vitejs/plugin-react**
- **Vitest 5** + **Testing Library** + **jsdom**
- **Oxlint** para análise estática
- **Lucide React** para ícones
- **GitHub Actions** (CI em Node 22)

## Estrutura do Projeto

```text
src/
├── components/
│   ├── BanksTab.tsx
│   ├── DddTab.tsx
│   ├── Header.tsx
│   ├── HolidaysTab.tsx
│   ├── RatesTab.tsx
│   └── StateFeedback.tsx
├── hooks/
│   └── useLocalStorage.ts
├── services/
│   ├── brasilApi.ts
│   └── brasilApi.test.ts
├── types/
│   └── brasil.ts
├── utils/
│   ├── formatters.ts
│   └── formatters.test.ts
├── App.tsx
├── App.test.tsx
├── App.css
├── index.css
└── main.tsx
```

## Como Executar Localmente

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Executar lint
npm run lint

# Executar testes unitários e de componentes
npm test

# Gerar build de produção
npm run build
```
