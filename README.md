# Travel Advisor

Guia de viagens em mapa: busque um destino e veja restaurantes, atrações e hotéis da região.

**Situação:** lista, filtros, mapa, busca de destino e clima prontos. Os lugares podem vir de dados de exemplo ou do travel-advisor (`PLACES_PROVIDER=rapidapi`), em que cada busca gasta 2 das 500 requisições mensais do plano gratuito. Próximo passo: validar o clima com uma chave real.

## Como rodar

Requer Node.js 22.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

O app abre em http://localhost:3000. Os lugares são fictícios e se repetem em qualquer região.

O mapa (OpenFreeMap) e a busca de cidades (Open-Meteo) não precisam de chave. O Open-Meteo gratuito só permite uso não comercial.

## Verificações

| Comando | O que faz |
| --- | --- |
| `npm run format:check` | Formatação |
| `npm run lint` | Regras de código |
| `npm run typecheck` | Tipos |
| `npm test` | Testes unitários e de componentes |
| `npm run build:e2e && npm run test:e2e` | Chaves fora do pacote e testes no navegador |

Antes do primeiro E2E: `npx playwright install --only-shell chromium`. O `build:e2e` usa chaves falsas; rode `npm run build` antes de `npm start`.

## Documentação

- [Especificação técnica](docs/SPECIFICATION.md): requisitos, arquitetura, API, telas, riscos e decisões pendentes
- [Plano de implementação](docs/IMPLEMENTATION_PLAN.md): fases, tarefas e dependências
- [Publicação](docs/DEPLOYMENT.md): Vercel, limite de buscas e dados reais
- [Padrões de desenvolvimento](CONTRIBUTING.md): código, testes, Git e segurança

## Stack

Next.js, React, TypeScript, Tailwind CSS e MapLibre.
