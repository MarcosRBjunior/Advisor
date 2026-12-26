# Padrões de desenvolvimento

Regras do projeto. O que pode ser verificado por ferramenta deve falhar no CI, em vez de depender de revisão. Variáveis e verificações de fases futuras do [plano](docs/IMPLEMENTATION_PLAN.md) entram junto com a funcionalidade.

## Idioma

- Código, branches, commits e pull requests: inglês.
- Interface e documentação: português do Brasil.

## Código

- TypeScript estrito. `any` é proibido; use `unknown` e valide.
- Dado externo só entra no domínio depois de validado com Zod.
- Funções puras ficam fora de componentes.
- Comentários explicam o motivo, não o que a linha faz.
- Extraia código comum quando a repetição tiver o mesmo motivo para mudar.
- Dependência nova precisa de justificativa no pull request.

| Item | Convenção | Exemplo |
| --- | --- | --- |
| Componente | PascalCase | `PlaceCard.tsx` |
| Hook | `use` + camelCase | `usePlaces.ts` |
| Demais arquivos | kebab-case | `filter-places.ts` |
| Tipo | PascalCase, sem prefixo `I` | `Place` |
| Constante global | UPPER_SNAKE_CASE | `SEARCH_DEBOUNCE_MS` |
| Teste | Ao lado do arquivo | `PlaceCard.test.tsx` |

## Componentes e hooks

- `components/ui` não conhece o domínio. Componentes de domínio ficam em `features/<domínio>`.
- Uma feature não importa arquivos internos de outra; `explore` faz a composição.
- `useEffect` só em hooks. Todo efeito declara as dependências e limpa o que criou.
- Valor que pode ser calculado não vira estado.
- Só `features/map` importa `@react-google-maps/api`.
- Só `src/server` lê chaves privadas, com `import "server-only"`.
- Estilos com Tailwind; cores e espaçamentos vêm do tema.
- Todo bloco com dados trata carregamento, vazio, erro e sucesso.

## Erros, validação e logs

- As rotas respondem com o formato e os códigos da [especificação](docs/SPECIFICATION.md#12-api).
- Nunca envie ao cliente a mensagem original do provedor.
- Não capture um erro sem tratá-lo ou relançá-lo.
- Logs em JSON com `requestId`, rota, status, duração e provedor.
- Nunca registre chaves, coordenadas do usuário ou texto buscado.

## API

- A API é interna e é publicada junto com o front-end, por isso não tem versão na rota.
- Se surgir outro consumidor, crie `/api/v1` antes de liberar o acesso.
- Prefira adicionar campos; remover ou renomear exige compatibilidade com páginas já abertas.

## Testes

- Toda regra de negócio tem teste. Toda correção começa por um teste que reproduz o defeito.
- Teste o comportamento visível, não detalhes internos.
- Nenhum teste automatizado chama serviços reais.
- Os casos críticos da [especificação](docs/SPECIFICATION.md#16-testes) são obrigatórios.

## Git

Fluxo: branch curta a partir da principal → pull request → CI verde → fast-forward local da principal e push, que preserva os commits como foram revisados. Não há commit direto na principal.

Branches: `<tipo>/<descrição-curta>`, por exemplo `feat/place-list`.

Commits seguem [Conventional Commits](https://www.conventionalcommits.org):

```
<type>(<scope>): <subject>

<body: why the change was needed>

<footer: BREAKING CHANGE or issue reference>
```

- Tipos: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`.
- Escopos: `explore`, `destinations`, `map`, `places`, `weather`, `api`; omita quando não ajudar.
- Assunto no imperativo, sem ponto final, com até 72 caracteres.
- Uma mudança lógica por commit; cada commit compila e passa nos testes.
- O corpo é opcional; use-o quando o motivo não for evidente.
- O rodapé contém apenas quebras de compatibilidade e referências a issues.

```
feat(places): cancel stale requests when the map area changes
fix(map): skip the search when the viewport is unchanged
```

## Pull requests

- Descreva o problema, a solução e como foi verificado. Inclua imagem se a tela mudou.
- Cite os requisitos atendidos (`RF-05`, `RN-09`).
- Decisão de arquitetura gera um registro em `docs/adr/NNNN-titulo.md`.

## Ambiente e secrets

| Variável | Onde | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Navegador | Mapa e autocomplete; restrita por domínio |
| `PLACES_PROVIDER` | Servidor | `rapidapi` ou `fixture` |
| `RAPIDAPI_KEY` | Servidor | Lugares |
| `OPENWEATHER_API_KEY` | Servidor | Clima; opcional, sem ela usa dados de exemplo |

- `.env.example` lista todas as variáveis, sem valores reais. `.env*.local` nunca entra no Git.
- O ambiente é validado ao iniciar; com variável obrigatória ausente, o servidor registra o motivo e responde 500 a tudo.
- Use chaves diferentes para desenvolvimento e produção.
- Chave vazada deve ser revogada na hora. Apagar o commit não resolve.

## Segurança

- Não renderize HTML de terceiros.
- Links externos passam pela função que aceita só `http` e `https`.
- O cliente nunca envia uma URL para o servidor buscar.

## CI/CD

1. Todo pull request executa instalação pelo lockfile, formatação, lint, tipos, testes, build, verificação de chaves no pacote e E2E.
2. Falha em qualquer etapa bloqueia o merge.
3. O merge na principal publica em produção, depois que a hospedagem for definida (D-11).
4. Problema em produção: volte para a versão anterior primeiro, investigue depois.

## Pronto significa

- Critérios de aceite atendidos e testados.
- Carregamento, vazio e erro implementados.
- Funciona pelo teclado.
- Documentação atualizada se o comportamento mudou.
