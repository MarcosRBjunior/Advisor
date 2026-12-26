# Travel Advisor

Guia de viagens em mapa: busque um destino e veja restaurantes, atrações e hotéis da região.

**Situação:** fundação e API de lugares prontas, com dados de exemplo. Próxima fase: mapa.

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

O app abre em http://localhost:3000. Nenhuma chave é necessária nesta fase.

## Verificações

| Comando | O que faz |
| --- | --- |
| `npm run format:check` | Formatação |
| `npm run lint` | Regras de código |
| `npm run typecheck` | Tipos |
| `npm test` | Testes unitários e de componentes |
| `npm run build && npm run test:e2e` | Testes no navegador |

Antes do primeiro E2E: `npx playwright install --only-shell chromium`.

## Documentação

- [Especificação técnica](docs/SPECIFICATION.md): requisitos, arquitetura, API, telas, riscos e decisões pendentes
- [Plano de implementação](docs/IMPLEMENTATION_PLAN.md): fases, tarefas e dependências
- [Padrões de desenvolvimento](CONTRIBUTING.md): código, testes, Git e segurança

## Stack

Next.js, React, TypeScript, Tailwind CSS e Google Maps.
