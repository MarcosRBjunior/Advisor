# Travel Advisor

Guia de viagens em mapa: busque um destino e veja restaurantes, atrações e hotéis da região.

**Situação:** lista, filtros, mapa e busca de destino prontos, com dados de exemplo. Próximos passos: validar com as chaves reais e adicionar o clima.

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

O app abre em http://localhost:3000. Os lugares são fictícios e se repetem em qualquer região.

Para ver o mapa e buscar cidades, preencha `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` no `.env.local`. Sem ela, a lista funciona normalmente.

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
