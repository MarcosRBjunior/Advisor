# PLANO DE IMPLEMENTAÇÃO

Sequência de execução da [especificação](SPECIFICATION.md). Cada tarefa vira uma issue e, em geral, um pull request. Testes fazem parte da própria tarefa.

As fases 2 e 3 podem andar em paralelo. A exceção é T-15, que espera T-11. O MVP termina na fase 5. Não há fase de banco de dados nem de autenticação, porque o produto não usa nenhum dos dois.

## Fase 0: Preparação

Objetivo: eliminar as incertezas externas antes de escrever código.

| Tarefa | O que fazer | Requisitos | Depende de |
| --- | --- | --- | --- |
| T-01 | Criar a chave do Google com Maps JavaScript API e Places API (New), restrição por domínio, cota diária e alerta de gasto. Criar as contas RapidAPI e OpenWeather | R-20, R-29 | D-09 |
| T-02 | Testar o travel-advisor nas três categorias. Registrar endpoints, parâmetros, campos, hosts das imagens, limites, preço e termos. Montar exemplos sintéticos com o mesmo formato | R-12 | T-01, D-02 |

**Pronto quando:** a fonte de dados está confirmada, ou D-02 foi reaberta com evidências.
Por decisão (D-09), o desenvolvimento começa com o provedor de exemplo. A fase 1 e as tarefas T-07, T-08, T-10 e T-11 não dependem de chaves. T-01 é necessária para T-13, e T-02 para T-09.

## Fase 1: Fundação

| Tarefa | O que fazer | Requisitos | Depende de |
| --- | --- | --- | --- |
| T-03 | Gerar o projeto com `create-next-app` (TypeScript, Tailwind, ESLint, App Router, `src/`). Gerar em pasta temporária e copiar, pois a raiz já tem arquivos. Remover o conteúdo de demonstração | R-16, R-18, R-21 | — |
| T-04 | Ativar TypeScript estrito, Prettier e regras de lint, incluindo a proibição de `useEffect` em componentes | R-25, R-26 | T-03 |
| T-05 | Configurar Vitest, Testing Library, MSW, Playwright e o CI | — | T-03 |
| T-06 | Validar o ambiente com Zod e publicar `.env.example` | RNF-05 | T-03 |
| T-16 | Criar as peças `Rating`, `Select`, `Skeleton` e `FallbackImage` | R-25 | T-04 |

**Pronto quando:** um clone novo instala, testa e compila seguindo o README, e o CI está verde.

## Fase 2: Dados de lugares

| Tarefa | O que fazer | Requisitos | Depende de |
| --- | --- | --- | --- |
| T-07 | Criar os tipos do domínio, a porta `PlacesProvider` e o adaptador de exemplo | R-12, R-30 | T-06 |
| T-08 | Criar a base HTTP: timeout, erros padronizados e logs com id da requisição | RNF-08 | T-06 |
| T-09 | Criar o adaptador travel-advisor com validação e normalização | R-12 | T-02, T-07, T-08 |
| T-10 | Expor `GET /api/places` | R-12 | T-07, T-08 |
| T-11 | Criar `usePlaces` com cancelamento e estados | R-28 | T-10 |

**Pronto quando:** os casos críticos 1, 10, 12 e 15 passam.

**Situação:** T-07, T-08, T-10 e T-11 concluídas, com os casos 1, 12 e 15 cobertos. Falta T-09, que traz o caso 10 e espera a chave da RapidAPI.

## Fase 3: Mapa

| Tarefa | O que fazer | Requisitos | Depende de |
| --- | --- | --- | --- |
| T-12 | Montar o header, as duas colunas e o reducer da exploração | R-02, R-24 | T-04 |
| T-13 | Criar `MapPanel` com zoom, `onIdle`, zoom mínimo e estado de erro | R-11, R-14, R-17, R-19 | T-01, T-12 |
| T-14 | Criar `useGeolocation` e a posição alternativa | R-27 | T-13, D-05 |
| T-15 | Criar `PlaceMarker` e a seleção compartilhada com a lista | R-10 | T-11, T-13, T-16 |

**Pronto quando:** os casos 2, 3, 4 e 6 passam.

**Situação:** T-13 a T-15 concluídas, com os casos cobertos. Falta T-01: o mapa foi conferido no modo de desenvolvimento do Google, ainda sem uma chave do projeto.

## Fase 4: Lista e filtros

| Tarefa | O que fazer | Requisitos | Depende de |
| --- | --- | --- | --- |
| T-17 | Criar `PlaceCard` com links seguros | R-08, R-09 | T-07, T-16 |
| T-18 | Criar `PlaceList` com todos os estados | R-07 | T-11, T-17 |
| T-19 | Criar os filtros e o título por categoria | R-04, R-05, R-06 | T-18, D-03 |

**Pronto quando:** os casos 7, 8, 9 e 11 passam, e lista e mapa mostram o mesmo conjunto.

**Situação:** T-12 e T-17 a T-19 concluídas, com os quatro casos cobertos.

## Fase 5: Busca de destino (fecha o MVP)

| Tarefa | O que fazer | Requisitos | Depende de |
| --- | --- | --- | --- |
| T-20 | Criar `useDestinationSuggestions` com pausa e token de sessão | R-22 | T-13, D-01 |
| T-21 | Criar `SearchBox` acessível e mover o mapa na seleção | R-03, R-23 | T-20 |

**Pronto quando:** o caso 5 passa e UC-01 a UC-05 funcionam, exceto o clima.

**Situação:** T-20 e T-21 concluídas, com o caso 5 coberto por respostas simuladas. Falta confirmar as sugestões reais com a chave de T-01.

## Fase 6: Clima

| Tarefa | O que fazer | Requisitos | Depende de |
| --- | --- | --- | --- |
| T-22 | Criar o adaptador OpenWeather e `GET /api/weather`, com cache de 10 min | R-13 | T-01, T-08, D-08 |
| T-23 | Criar `useWeather` e a exibição | R-13 | T-21, T-22, D-04 |

**Pronto quando:** o caso 13 passa.

**Situação:** T-22 e T-23 concluídas, com o caso 13 coberto por respostas simuladas. Falta confirmar com uma chave da OpenWeather.

## Fase 7: Qualidade e segurança

| Tarefa | O que fazer | Requisitos | Depende de |
| --- | --- | --- | --- |
| T-24 | Aplicar cabeçalhos, CSP e a verificação de chaves no pacote | RNF-05 | Fase 5 |
| T-25 | Revisar acessibilidade e implementar o layout mobile | RNF-07, RNF-10 | Fase 5, D-06 |
| T-26 | Completar os E2E de UC-01 a UC-05 | R-15 | Fase 5 |
| T-27 | Medir e ajustar o desempenho, com foco nos marcadores | RNF-11 | Fase 5 |

**Pronto quando:** os 15 casos críticos passam no CI.

**Situação:** T-24 a T-27 concluídas. Falta o caso 10, que depende de T-09. Medição local com o Lighthouse em 26/12/2026, com dados de exemplo e sem chave válida do Google:

| | Desempenho | Acessibilidade | LCP | CLS |
| --- | --- | --- | --- | --- |
| Desktop | 99 | 100 | 1,0 s | 0,001 |
| Celular | 100 | 100 | 0,8 s | 0 |

Repetir em produção, com fotos reais. O INP só pode ser medido com visitantes reais.

## Fase 8: Publicação e observabilidade

| Tarefa | O que fazer | Requisitos | Depende de |
| --- | --- | --- | --- |
| T-28 | Publicar as páginas de privacidade e termos, a atribuição, incluindo o logo da OpenWeather, e o nome final | Políticas do Google | D-07 |
| T-29 | Publicar com variáveis por ambiente, limite por IP, domínio na chave do Google e consulta de logs | RNF-06 | T-24 a T-28, D-11 |

**Situação:** as páginas de privacidade e termos de T-28 estão prontas. Faltam o nome final (D-07), o logo da OpenWeather e T-29.

**Pronto quando:** a produção responde aos casos de uso com dados reais, as chaves estão restritas e um alerta de gasto está ativo.
