# Especificação técnica: Travel Advisor

Fonte: "Projeto 16: Trip Advisor", PDF de 6 páginas. As páginas citadas são as físicas do arquivo (1 a 6); a numeração impressa começa na página 2.

## Como ler este documento

| Marca | Significado |
| --- | --- |
| **[PDF]** | Está escrito ou desenhado no documento |
| **[INFERÊNCIA]** | Conclusão lógica a partir do que está no PDF |
| **[PROPOSTA]** | Decisão técnica sugerida, que não vem do PDF |
| **[PENDÊNCIA]** | Precisa de definição; detalhada na seção 21 (D-xx) |
| **[EXTERNO]** | Fato verificado fora do PDF em 25/12/2026, com fonte na seção 14 |

Identificadores: `R` requisito do PDF, `RF` funcional, `RNF` não funcional, `RN` regra de negócio, `D` decisão, `T` tarefa.

### Requisitos extraídos do PDF

| ID | Requisito | Pág. |
| --- | --- | --- |
| R-01 | Projeto de front-end, nível avançado | 1 |
| R-02 | Header com o nome "Travel Advisor" | 2 |
| R-03 | Texto "Explore novos lugares" e campo de busca com ícone de lupa | 2 |
| R-04 | Título da lista de acordo com a categoria | 2 |
| R-05 | Filtro "tipo" (exemplo: Restaurante) | 2 |
| R-06 | Filtro "avaliação" (exemplo: "Acima ★★★★") | 2 |
| R-07 | Lista com rolagem própria | 2 |
| R-08 | Card com imagem, nome, estrelas, quantidade de avaliações, endereço e telefone | 2 |
| R-09 | Links externos no card: "Trip Advisor" e "website" | 2 |
| R-10 | Marcadores no mapa com nome, foto e estrelas | 2 |
| R-11 | Controles de zoom (+/−) no mapa | 2 |
| R-12 | Lugares (restaurantes, atrações/pontos turísticos e hotéis) via travel-advisor na RapidAPI | 2, 6 |
| R-13 | Clima via Open Weather Map na RapidAPI, para cada cidade buscada ("nível extra") | 2, 4 |
| R-14 | Google Maps para o mapa e a navegação nele | 2 |
| R-15 | O app deve ser um guia para viagens | 3 |
| R-16 | Stack: Next.js, TypeScript, TailwindCSS e React | 3, 4 |
| R-17 | Biblioteca `@react-google-maps/api` | 3, 4 |
| R-18 | Projeto criado com `create-next-app`, com TypeScript | 4 |
| R-19 | Reagir à mudança de posição do mapa (o PDF cita a prop `onChange`) | 5 |
| R-20 | API key no Google Maps Platform, com "Maps JavaScript API" habilitada | 5 |
| R-21 | TailwindCSS recomendado para os estilos | 5 |
| R-22 | Input de destinos interage com a API a cada `onKeyDown` | 5 |
| R-23 | Componente de autocomplete no input | 5 |
| R-24 | Dois grandes componentes: lista à esquerda e mapa à direita | 5 |
| R-25 | Componentes modulares, DRY, atômicos e reutilizáveis | 5 |
| R-26 | Lógica de `useEffect` separada em arquivo próprio para hooks | 5 |
| R-27 | Hook de geolocalização, carregado uma única vez (`getCurrentPosition`) | 5 |
| R-28 | Hook que recebe os resultados do fetch para a coordenada de busca | 6 |
| R-29 | Cadastro na RapidAPI | 6 |
| R-30 | FoodKit.io como opção secundária de dados | 6 |
| R-31 | Foco em React Hooks e consumo de APIs | 3 |

### O que o PDF não menciona

Login, cadastro de usuários, favoritos, reservas, pagamentos, avaliações escritas no app, painel administrativo, upload, notificações, banco de dados, metas de desempenho, acessibilidade, layout mobile e hospedagem. Nada disso foi adicionado como requisito.

---

# 1. Visão geral

Aplicação web de uma tela para explorar uma região **[PDF R-15, R-24]**. O usuário busca um destino ou move o mapa, e o app mostra restaurantes, atrações ou hotéis daquela área, ao mesmo tempo em lista e em marcadores. O clima da cidade buscada é o nível extra.

O mapa é a peça central **[PROPOSTA]**: buscar um destino e obter a geolocalização apenas movem o mapa, e é a área visível que define a consulta de lugares. Um único gatilho evita chamadas duplicadas.

# 2. Objetivos

| Objetivo | Origem |
| --- | --- |
| Encontrar lugares para visitar, comer e se hospedar em uma região | [PDF] R-12, R-15 |
| Navegar pela região usando o mapa | [PDF] R-14 |
| Refinar por categoria e avaliação | [PDF] R-05, R-06 |
| Ver o tempo da cidade buscada | [PDF] R-13 |
| Demonstrar domínio de hooks e consumo de APIs, como peça de portfólio | [PDF] R-31; portfólio: capa |
| Não expor chaves pagas nem gerar custo inesperado | [PROPOSTA] |

# 3. Escopo

| Módulo | Funcionalidades | Subfuncionalidades |
| --- | --- | --- |
| M1 Busca de destino | RF-01 | Sugestões, teclado, seleção, mover o mapa |
| M2 Localização | RF-02 | Permissão, posição inicial alternativa |
| M3 Mapa | RF-03, RF-04 | Navegação, zoom, marcadores, seleção |
| M4 Lugares | RF-05, RF-06, RF-07, RF-08, RF-09 | Consulta por área, lista, card, categoria, avaliação, links |
| M5 Clima | RF-10 | Consulta por cidade, exibição |

Fora do escopo: tudo o que está em "O que o PDF não menciona".

# 4. Requisitos funcionais

Todas as funcionalidades são públicas: a permissão é "Visitante" em todas (seção 7).

### RF-01 Buscar destino (R-03, R-22, R-23)

- **Objetivo:** levar o mapa ao destino digitado.
- **Entrada:** texto no campo do header.
- **Processamento:** aguarda uma pausa na digitação, pede sugestões ao Open-Meteo, que já trazem as coordenadas. Sugere só cidades **[INFERÊNCIA]**, porque o clima é por cidade (R-13).
- **Saída:** lista de sugestões; mapa reposicionado; destino gravado como "cidade buscada".
- **Regras:** RN-01, RN-02.
- **Validações:** texto sem espaços nas pontas; mínimo de 3 caracteres **[PROPOSTA]**.
- **Alternativos:** navegar com setas, confirmar com Enter, fechar com Esc.
- **Exceções:** nenhuma sugestão → "Nenhum destino encontrado"; falha → mensagem no próprio campo, com o mapa ainda utilizável.
- **Aceite:**
  - Dado "Belo Horizonte" digitado, quando seleciono a sugestão, então o mapa mostra a cidade e a lista é atualizada.
  - Dado que digito 10 letras seguidas, então é feita no máximo uma consulta por pausa, e não 10.
  - Dada uma resposta antiga que chega depois de uma nova, então a antiga é ignorada.

### RF-02 Iniciar na minha localização (R-27)

- **Objetivo:** abrir o app em uma região relevante.
- **Entrada:** permissão do navegador.
- **Processamento:** uma chamada a `navigator.geolocation.getCurrentPosition` por carregamento da página.
- **Saída:** mapa centralizado no usuário ou na posição alternativa.
- **Regras:** RN-04, RN-05, RN-06.
- **Validações:** API disponível no navegador; timeout de 8 s **[PROPOSTA]**.
- **Exceções:** permissão negada, indisponibilidade ou timeout → posição alternativa (D-05), sem bloquear a tela.
- **Aceite:**
  - Permissão concedida centraliza o mapa no usuário.
  - Permissão negada mostra a posição alternativa e o app segue funcional.
  - Se o usuário já buscou ou moveu o mapa, a posição tardia não o tira do lugar.

### RF-03 Navegar no mapa (R-11, R-14, R-19)

- **Objetivo:** explorar outras áreas.
- **Entrada:** arrastar, zoom, botões +/−.
- **Processamento:** ao parar o movimento (`onMoveEnd`), lê os limites visíveis.
- **Saída:** nova área de busca.
- **Regras:** RN-07, RN-08, RN-09.
- **Validações:** limites válidos; zoom mínimo para consultar.
- **Exceções:** falha ao carregar o mapa → aviso com "Recarregar página" no painel; a lista e a busca de cidades continuam.
- **Aceite:** a primeira área é consultada sozinha, assim como a de um destino escolhido. Depois, mover o mapa só mostra o botão "Buscar nesta área", porque cada consulta gasta 2 das 500 requisições mensais.

### RF-04 Ver lugares no mapa (R-10)

- **Objetivo:** localizar visualmente os resultados.
- **Entrada:** a mesma coleção filtrada da lista.
- **Processamento:** um marcador por lugar com coordenadas.
- **Saída:** mini card com nome, foto e estrelas.
- **Regras:** RN-10, RN-11, RN-12.
- **Alternativo:** clicar no marcador destaca o card e rola a lista até ele **[PROPOSTA]**.
- **Exceções:** sem foto → imagem substituta; sem coordenadas → só na lista.
- **Aceite:** marcadores e lista mostram o mesmo conjunto depois de qualquer filtro.

### RF-05 Listar lugares da área (R-07, R-12, R-24, R-28)

- **Objetivo:** mostrar o que existe na região.
- **Entrada:** área visível e categoria.
- **Processamento:** o hook `usePlaces` chama `GET /api/places`; o servidor consulta o provedor e normaliza a resposta.
- **Saída:** lista com rolagem própria.
- **Regras:** RN-07, RN-09, RN-10, RN-13, RN-14.
- **Validações:** parâmetros conferidos no servidor; itens inválidos descartados.
- **Exceções:** lista vazia, limite atingido, timeout ou provedor fora do ar (estados na seção 13).
- **Aceite:** mudar a área ou a categoria cancela a consulta anterior, e o resultado exibido é sempre o da última seleção.

### RF-06 Filtrar por tipo (R-04, R-05)

- **Objetivo:** alternar entre restaurantes, atrações e hotéis.
- **Entrada:** seletor "Tipo".
- **Processamento:** nova consulta para a área atual.
- **Saída:** lista, marcadores e título atualizados.
- **Regras:** RN-15, RN-16.
- **Validações:** somente os três valores previstos.
- **Aceite:** escolher "Hotéis" muda o título e substitui os resultados, sem mover o mapa.

### RF-07 Filtrar por avaliação (R-06)

- **Objetivo:** esconder lugares com nota baixa.
- **Entrada:** seletor "Avaliação".
- **Processamento:** filtro local, sem nova chamada.
- **Saída:** lista e marcadores filtrados.
- **Regras:** RN-17, RN-18.
- **Validações:** somente as opções previstas (D-03).
- **Exceção:** o filtro remove tudo → "Nenhum lugar com essa avaliação" e ação "Limpar filtro".
- **Aceite:** mudar a nota não gera requisição; limpar o filtro restaura todos os itens.

### RF-08 Ver detalhes no card (R-08)

- **Objetivo:** apresentar o essencial de cada lugar.
- **Entrada:** um `Place`.
- **Processamento:** formatação em pt-BR.
- **Saída:** imagem, nome, estrelas, quantidade de avaliações, endereço e telefone.
- **Regras:** RN-12, RN-19.
- **Validações:** campo ausente não deixa rótulo ou ícone vazio.
- **Aceite:** um lugar sem telefone não mostra o ícone; "1 avaliação" no singular; as estrelas têm texto alternativo com a nota.

### RF-09 Abrir links externos (R-09)

- **Objetivo:** levar à página do Tripadvisor ou ao site do lugar.
- **Entrada:** clique em "Trip Advisor" ou "Website".
- **Processamento:** link comum em nova aba.
- **Regras:** RN-20.
- **Validações:** só `http` e `https`.
- **Exceção:** URL ausente ou inválida → link não aparece.
- **Aceite:** links abrem em nova aba com `rel="noopener noreferrer"`; `javascript:` nunca é renderizado.

### RF-10 Ver o clima da cidade buscada (R-13)

- **Objetivo:** ajudar a planejar a visita.
- **Entrada:** coordenadas do destino selecionado.
- **Processamento:** `useWeather` chama `GET /api/weather`.
- **Saída:** temperatura em °C, descrição em português e ícone. A posição na tela não está no wireframe (D-04).
- **Regras:** RN-21, RN-22.
- **Exceção:** falha → "Clima indisponível", sem afetar lugares ou mapa.
- **Aceite:** buscar uma cidade mostra o clima dela; arrastar o mapa não altera o clima; uma falha não impede a lista.

# 5. Requisitos não funcionais

| ID | Requisito | Marca | Critério |
| --- | --- | --- | --- |
| RNF-01 | Next.js, React, TypeScript e Tailwind | [PDF] R-16 | Sem outra biblioteca de estilos |
| RNF-02 | Componentes atômicos, sem duplicação | [PDF] R-25 | Um único `Rating`, um único `Select` |
| RNF-03 | `useEffect` só em hooks | [PDF] R-26 | Regra de lint em `src/components` |
| RNF-04 | Mapa com `react-map-gl` e MapLibre, no lugar de `@react-google-maps/api` (D-13) | [PDF] R-17, alterado | Isolado em `features/map` |
| RNF-05 | Chaves privadas só no servidor | [PROPOSTA] | Ausentes do pacote do navegador |
| RNF-06 | Consumo de cota controlado | [PROPOSTA] | Pausa na digitação, consulta só com o mapa parado, limite por IP |
| RNF-07 | Acessibilidade WCAG 2.2 AA | [PROPOSTA] | Teclado completo; axe sem violações críticas |
| RNF-08 | Falha isolada por bloco | [PROPOSTA] | Clima fora do ar não derruba a lista |
| RNF-09 | Interface em pt-BR | [INFERÊNCIA] do wireframe | Textos em um módulo único |
| RNF-10 | Responsividade | [PROPOSTA] D-06 | Abaixo de 768 px, lista e mapa se alternam |
| RNF-11 | Metas de desempenho | [PROPOSTA] | LCP ≤ 2,5 s, INP ≤ 200 ms e CLS ≤ 0,1 |

# 6. Regras de negócio

| ID | Regra | Marca |
| --- | --- | --- |
| RN-01 | A digitação interage com a API de sugestões | [PDF] R-22 |
| RN-02 | A consulta parte da mudança de valor, com pausa de 300 ms; `onKeyDown` trata setas, Enter e Esc (D-01) | [PROPOSTA] |
| RN-03 | Retirada em D-13: tratava da cobrança por sessão do Google | — |
| RN-04 | A geolocalização é pedida uma única vez | [PDF] R-27 |
| RN-05 | A coordenada do usuário não é salva nem registrada em log | [PROPOSTA] |
| RN-06 | Ação do usuário tem prioridade sobre geolocalização tardia | [PROPOSTA] |
| RN-07 | Lugares são consultados pela área visível, a pedido quando o visitante move o mapa | [INFERÊNCIA] R-19, R-28 |
| RN-08 | Abaixo do zoom mínimo não há consulta; aparece "Aproxime o mapa" | [PROPOSTA] |
| RN-09 | Só a última consulta vale; as anteriores são canceladas | [PROPOSTA] |
| RN-10 | Lista e mapa usam o mesmo conjunto filtrado | [INFERÊNCIA] R-24 |
| RN-11 | Lugar sem coordenadas aparece só na lista | [PROPOSTA] |
| RN-12 | Lugar sem foto recebe imagem substituta | [PROPOSTA] |
| RN-13 | Itens sem identificador ou nome são descartados | [PROPOSTA] |
| RN-14 | Conteúdo do provedor não é gravado em banco nem em cache compartilhado | [PROPOSTA], por cautela com os termos (seção 14) |
| RN-15 | Categorias: restaurantes, atrações e hotéis | [PDF] R-12 |
| RN-16 | A categoria inicial é restaurantes | [INFERÊNCIA] do wireframe |
| RN-17 | O filtro mostra notas iguais ou superiores à escolhida (D-03) | [PENDÊNCIA] |
| RN-18 | Com filtro ativo, lugar sem nota não aparece | [PROPOSTA] |
| RN-19 | Dado ausente é omitido, nunca inventado | [PROPOSTA] |
| RN-20 | Links externos abrem em nova aba | [PROPOSTA] |
| RN-21 | O clima pertence à cidade buscada, não ao centro do mapa | [PDF] R-13 |
| RN-22 | O clima mostrado é o atual (D-04) | [PENDÊNCIA] |

# 7. Usuários e permissões

O PDF não cita perfis nem login. Existe um perfil: **Visitante** anônimo **[INFERÊNCIA]**. O **Operador** é quem mantém chaves e publicação fora do app **[hipótese arquitetural]**; não tem tela.

| Funcionalidade | Visitante | Operador (hipótese) |
| --- | --- | --- |
| RF-01 a RF-10 | Sim | Sim, como visitante |
| Configurar chaves e cotas | Não | Sim, nos painéis dos fornecedores |
| Ver logs | Não | Sim, na hospedagem |

# 8. Casos de uso

| ID | Caso de uso | Principal | Alternativos | Exceções | RF |
| --- | --- | --- | --- | --- | --- |
| UC-01 | Explorar perto de mim | Abre, permite, vê lugares | Nega e vê a posição alternativa | Sem suporte ou timeout | 02, 05 |
| UC-02 | Explorar um destino | Digita, seleciona, vê lugares e clima | Usa só o teclado | Sem sugestão ou falha | 01, 05, 10 |
| UC-03 | Explorar pelo mapa | Move, para, vê novos lugares | Zoom amplo pede aproximação | Mapa não carrega | 03, 04, 05 |
| UC-04 | Refinar resultados | Escolhe tipo e nota | Limpa a nota | Nada restou | 06, 07 |
| UC-05 | Conhecer um lugar | Lê o card e abre um link | Chega pelo marcador | Link ausente | 04, 08, 09 |

# 9. Fluxos

### 9.1 Do movimento ao resultado

```mermaid
flowchart TD
  G[Geolocalização] --> M[Mapa se move]
  S[Destino selecionado] --> M
  U[Usuário arrasta ou dá zoom] --> M
  M --> I[onIdle]
  I --> Z{Zoom suficiente?}
  Z -- não --> A[Aproxime o mapa]
  Z -- sim --> B{Área mudou?}
  B -- não --> N[Nenhuma chamada]
  B -- sim --> F[usePlaces cancela a anterior e consulta]
  C[Categoria mudou] --> F
  F --> R[Coleção de lugares]
  R --> Q[Filtro local por nota]
  Q --> L[Lista]
  Q --> K[Marcadores]
  S --> W[useWeather]
```

### 9.2 Busca de destino

```mermaid
sequenceDiagram
  actor V as Visitante
  participant H as SearchBox
  participant P as Open-Meteo
  participant M as Mapa
  participant S as Servidor Next.js
  participant T as Provedor de lugares
  participant O as OpenWeather
  V->>H: digita "Belo Hor"
  H->>H: aguarda 300 ms
  H->>P: sugestões
  P-->>H: cidades com coordenadas
  V->>H: seleciona
  H->>M: centraliza com zoom que permite busca
  par Lugares
    M->>S: GET /api/places (onMoveEnd)
    S->>T: consulta com chave privada
    T-->>S: resposta
    S-->>M: lugares normalizados
  and Clima
    H->>S: GET /api/weather
    S->>O: consulta com chave privada
    O-->>S: resposta
    S-->>H: clima normalizado
  end
```

### 9.3 Detalhamento

| Passo | Destino (UC-02) | Área (UC-03) | Geolocalização (UC-01) |
| --- | --- | --- | --- |
| 1. Quem inicia | Visitante, ao digitar | Visitante, ao mover o mapa | App, ao carregar |
| 2. O que acontece | Sugestões, seleção, mapa se move | Mapa para e a área é lida | Navegador pede permissão |
| 3. Dados | Texto | Quatro limites, categoria | Permissão |
| 4. Validações | Mínimo de 3 caracteres | Limites, zoom, área diferente | Suporte, timeout |
| 5. Serviço | Open-Meteo | `/api/places` e provedor | API do navegador |
| 6. Sucesso | Mapa, lista e clima mudam | Lista e marcadores mudam | Mapa no usuário |
| 7. Erro | Mensagem no campo | Mensagem na lista com nova tentativa | Posição alternativa |

### 9.4 Ciclo de vida da consulta de lugares

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> loading: área definida
  loading --> success: itens
  loading --> empty: zero itens
  loading --> error: falha
  loading --> loading: nova área cancela a anterior
  success --> loading: área ou categoria
  empty --> loading: área ou categoria
  error --> loading: tentar novamente
```

O caso "filtro removeu tudo" é derivado de `success` na interface; não é um estado da consulta.

# 10. Arquitetura

```mermaid
flowchart LR
  subgraph Navegador
    UI[Componentes React] --> HK[Hooks]
  end
  subgraph Next.js
    PG[Página] 
    AP["/api/places"] --> PP[Porta PlacesProvider]
    AW["/api/weather"] --> WP[Porta WeatherProvider]
  end
  HK --> AP
  HK --> AW
  UI --> MP[OpenFreeMap]
  UI --> OM[Open-Meteo, cidades]
  PP --> RA[travel-advisor na RapidAPI]
  PP -.-> FX[Dados de exemplo]
  WP --> OW[OpenWeather]
```

**Visão geral [PROPOSTA]:** uma única aplicação Next.js, com uma camada fina de servidor. O PDF pede só front-end, mas chamar a RapidAPI no navegador exporia a chave paga a qualquer visitante. As rotas do próprio Next.js resolvem isso sem um segundo projeto.

| Alternativa | Vantagem | Desvantagem | Decisão |
| --- | --- | --- | --- |
| **Next.js com rotas de servidor** | Protege chaves, um só deploy | Um salto a mais | **Escolhida** |
| Só navegador | Mais simples, literal ao PDF | Expõe chave paga | Rejeitada |
| Backend separado (Nest, Express) | Escala independente | Dois deploys para dois endpoints | Desproporcional |

| Tema | Decisão [PROPOSTA] | Por quê |
| --- | --- | --- |
| Frontend | Next.js App Router; página no servidor e área interativa no cliente | [PDF] pede Next.js; o mapa depende do navegador |
| Estado | Hooks nativos e um reducer para a exploração | O PDF quer treinar hooks; uma tela não justifica Redux |
| Busca de dados | `useEffect` com `AbortController` dentro de hooks | Atende R-26 e R-28 de forma direta. TanStack Query é a alternativa; seu maior ganho é o cache, restrito aqui (RN-14) |
| Validação | Zod nos parâmetros, nas respostas externas e no ambiente | Dados externos podem mudar sem aviso |
| Banco de dados | Nenhum | Nada no PDF precisa ser salvo |
| Autenticação | Nenhuma | Não há perfis |
| Arquivos | Nenhum armazenamento; imagens vêm da origem | Não há upload |
| Filas e eventos | Nenhum | Tudo é consulta imediata |
| Cache | Nenhum para lugares; 10 min para clima, por coordenada arredondada | Termos do Tripadvisor; clima muda devagar |
| Logs | JSON no servidor, com id da requisição, rota, status, duração e provedor | Diagnóstico sem dados pessoais |
| Observabilidade | Logs da hospedagem; ferramenta de erros é opcional | Suficiente para portfólio |
| Erros | Formato único (seção 12) e mensagem por bloco | RNF-08 |
| Escalabilidade | Servidor sem estado; o gargalo é a cota do provedor | Limite por IP e controle de chamadas |

**Portas e adaptadores:** `PlacesProvider` e `WeatherProvider` definem o contrato, e cada fornecedor é um adaptador. Isso se justifica porque o PDF já prevê uma segunda fonte (R-30) e um dos fornecedores citados já saiu do ar.

# 11. Banco de dados

**Não há banco de dados.** O PDF não descreve nenhuma informação que o sistema precise guardar, e os termos verificados do Tripadvisor proíbem armazenar conteúdo (seção 14). Por isso não há SQL inicial, chaves estrangeiras ou índices: criá-los seria inventar requisito. Se favoritos ou contas forem aprovados (D-10), esta seção deve ser refeita, guardando só o identificador do lugar.

As entidades abaixo existem em memória, como contratos TypeScript.

### Place: lugar normalizado

| Campo | Tipo | Obrigatório | Regra |
| --- | --- | --- | --- |
| `id` | string | Sim | Identificador no provedor; único na coleção |
| `category` | `restaurants` \| `attractions` \| `hotels` | Sim | RN-15 |
| `name` | string | Sim | Não vazio |
| `coordinates` | Coordinates \| null | Sim | RN-11 |
| `imageUrl` | string \| null | Sim | https |
| `rating` | number \| null | Sim | 0 a 5 |
| `reviewCount` | number \| null | Sim | Inteiro ≥ 0 |
| `address` | string \| null | Sim | — |
| `phone` | string \| null | Sim | — |
| `tripadvisorUrl` | string \| null | Sim | http(s) |
| `websiteUrl` | string \| null | Sim | http(s) |

"Obrigatório" indica que a chave sempre existe; `null` significa que o provedor não informou.

### Demais entidades

| Entidade | Finalidade | Campos |
| --- | --- | --- |
| Coordinates | Ponto | `lat` −90 a 90; `lng` −180 a 180 |
| Bounds | Área visível | `south`, `west`, `north`, `east`; `south < north`; `west > east` indica a linha de data |
| Destination | Cidade buscada | `id`, `name`, `coordinates` |
| Weather | Clima atual | `temperatureC`, `description`, `iconCode`, `observedAt` (ISO 8601), `attribution` (crédito exigido pela fonte, ou `null` nos dados de exemplo) |
| PlaceFilters | Filtros | `category`, `minRating: number \| null` |

### Modelo conceitual

```mermaid
erDiagram
  DESTINATION ||--o| WEATHER : "tem"
  DESTINATION ||--o| BOUNDS : "centraliza"
  BOUNDS ||--o{ PLACE : "contém"
  PLACE_FILTERS ||--o{ PLACE : "seleciona"
  PLACE ||--o| COORDINATES : "fica em"
```

# 12. API

API interna, consumida só por este front-end. Ambas as rotas são `GET`, sem body e sem login, com limite por IP **[PROPOSTA]**.

## Módulo Lugares

### `GET /api/places`

Objetivo: lugares de uma categoria em uma área. Requisitos: R-12, R-28.

| Parâmetro | Tipo | Obrigatório | Validação |
| --- | --- | --- | --- |
| `category` | enum | Sim | `restaurants`, `attractions`, `hotels` |
| `south`, `north` | number | Sim | −90 a 90, `south < north` |
| `west`, `east` | number | Sim | −180 a 180 |

Área com mais de 5 graus de altura ou largura retorna 400. O valor é provisório e será calibrado com respostas reais (T-02).

```json
{
  "data": [
    {
      "id": "123",
      "category": "restaurants",
      "name": "Los Italians",
      "coordinates": { "lat": -19.93, "lng": -43.93 },
      "imageUrl": null,
      "rating": 5,
      "reviewCount": 7,
      "address": "endereço",
      "phone": "+55 42142",
      "tripadvisorUrl": null,
      "websiteUrl": null
    }
  ]
}
```

Área sem lugares retorna 200 com `data: []`.

## Módulo Clima

### `GET /api/weather`

Objetivo: clima atual de um ponto. Requisito: R-13. Parâmetros obrigatórios: `lat` e `lng`, dentro das faixas válidas.

```json
{
  "data": {
    "temperatureC": 24.3,
    "description": "céu limpo",
    "iconCode": "01d",
    "observedAt": "2026-12-25T15:00:00.000Z",
    "attribution": {
      "label": "Weather data provided by OpenWeather",
      "url": "https://openweathermap.org"
    }
  }
}
```

## Erros

```json
{ "error": { "code": "UPSTREAM_TIMEOUT", "message": "The provider took too long.", "requestId": "..." } }
```

| HTTP | `code` | Quando | Interface |
| --- | --- | --- | --- |
| 400 | `INVALID_PARAMS` | Parâmetro ausente ou inválido | Mensagem genérica; indica defeito |
| 429 | `RATE_LIMITED` | Limite por IP | "Muitas buscas. Aguarde um instante." |
| 500 | `INTERNAL_ERROR` | Falha não prevista | "Algo deu errado" e nova tentativa |
| 502 | `UPSTREAM_ERROR` | Provedor falhou ou mudou o formato | "Serviço indisponível" e nova tentativa |
| 503 | `QUOTA_EXCEEDED` | Cota do provedor esgotada | "Limite de consultas atingido" |
| 504 | `UPSTREAM_TIMEOUT` | Sem resposta em 8 s | "Demorou demais" e nova tentativa |

O servidor não repete chamadas pagas automaticamente. Chave recusada pelo provedor vira 502 para o cliente e log de erro para o operador.

**Autocomplete:** o navegador chama o Open-Meteo diretamente. Não há chave a proteger, e o limite de uso vale por visitante, portanto não tem rota própria.

# 13. Frontend

### Rotas

| Rota | Conteúdo | Marca |
| --- | --- | --- |
| `/` | Exploração | [PDF] |
| `/privacy`, `/terms` | Privacidade, termos e créditos dos dados do mapa e das cidades | [PROPOSTA] |
| `not-found`, `error` | Páginas padrão de erro | [PROPOSTA] |

### Tela Exploração (`/`)

- **Objetivo:** encontrar lugares em uma região. **Acesso:** Visitante.
- **Dependências:** `/api/places`, `/api/weather`, OpenFreeMap e Open-Meteo.
- **Navegação:** links externos, privacidade e termos.

```mermaid
flowchart TD
  X[ExploreScreen] --> H[Header]
  X --> P[PlacesPanel]
  X --> M[MapPanel]
  H --> SB[SearchBox]
  H -.-> W[WeatherBadge]
  P --> F[PlaceFilters]
  F --> SE[Select]
  P --> PL[PlaceList]
  PL --> PC[PlaceCard]
  PC --> RT[Rating]
  PC --> IM[FallbackImage]
  M --> PM[PlaceMarker]
  PM --> RT
  PM --> IM
```

A posição de `WeatherBadge` depende de D-04.

| Bloco | Exibe | Ações | Loading | Vazio | Erro |
| --- | --- | --- | --- | --- | --- |
| Header e busca | Nome, "Explore novos lugares", campo | Digitar, selecionar, limpar | Indicador no campo | "Nenhum destino encontrado" | "Não foi possível buscar destinos" |
| Filtros | Tipo e avaliação | Alterar | Continuam ativos | — | — |
| Lista | Título da categoria e cards | Rolar, abrir links | Cards esqueleto | "Nenhum lugar nesta área" ou "Nenhum lugar com essa avaliação" | Mensagem da seção 12 |
| Mapa | Mapa e marcadores | Arrastar, zoom, selecionar | Fundo neutro | Mapa sem marcadores; "Aproxime o mapa" | "Não foi possível carregar o mapa" |
| Clima | Temperatura, descrição, ícone | — | Esqueleto | Oculto até haver busca | "Clima indisponível" |

### Hooks

| Hook | Responsabilidade | Origem |
| --- | --- | --- |
| `useGeolocation` | Posição do usuário, uma vez | [PDF] R-27 |
| `usePlaces` | Lugares por área e categoria, com cancelamento | [PDF] R-28 |
| `useWeather` | Clima do destino | [PDF] R-13 |
| `useDestinationSuggestions` | Sugestões e seleção | [PDF] R-22, R-23 |
| `useDebouncedValue` | Pausa na digitação | [PROPOSTA] |

### Correções ao texto do PDF

| O PDF diz | Problema | Adotado |
| --- | --- | --- |
| Carregar uma vez, "sem dependency array" | Sem o array, o efeito roda a cada renderização | Array vazio `[]`, que cumpre a intenção de "uma vez" |
| Prop `onChange` ao mover o mapa | Não existe em `@react-google-maps/api` 2.20.8 **[EXTERNO]** | `onMoveEnd` de `react-map-gl`, chamado quando o mapa para |
| `navigator.geologaction` | Erro de digitação | `navigator.geolocation` |

Os marcadores usam `Marker`, de `react-map-gl`, porque permite o mini card do wireframe em React.

# 14. Integrações

Situação verificada em 25/12/2026 **[EXTERNO]**. "Host ativo" quer dizer que o gateway da RapidAPI reconhece o serviço (401 sem chave; um host inexistente devolve 404). **Não prova que os dados retornem.** Isso só é confirmado com uma chave (T-02).

| Serviço | Papel | Situação | Decisão |
| --- | --- | --- | --- |
| travel-advisor (RapidAPI) | Lugares | Testado em 26/12/2026: as buscas antigas por área (`list-in-boundary`) foram desativadas, e as `v2` funcionam. Plano Basic: grátis, 500 requisições/mês, limite rígido | Provedor principal no plano gratuito (D-02) |
| Open Weather Map (RapidAPI) | Clima | Host ativo; não testado | Usar a API direta da OpenWeather (D-08) |
| OpenWeather direta | Clima | Plano gratuito: 60 chamadas/min e 1 milhão/mês. Consulta por nome está obsoleta | Consultar por coordenada, `units=metric`, `lang=pt_br`. Exige crédito visível com texto, link e logo |
| FoodKit.io | Lugares, secundária | **Link do PDF retorna 404** | Inviável; ver D-02 |
| Maps JavaScript API | Mapa | Ativa | Conforme o PDF |
| Places API (New) | Autocomplete | O autocomplete antigo não aceita clientes novos desde 01/03/2025 | Usar `AutocompleteSuggestion`. **Exige habilitar uma API que o PDF não cita** |
| Terra (Tripadvisor oficial) | Alternativa | Substitui a Content API, encerrada em 31/08/2026 | Avaliar em D-02 |

**travel-advisor na prática** (formato observado, sem documentação completa do provedor):

- `POST {categoria}/v2/list` com `boundingBox` devolve até 30 lugares da área, sem coordenadas. O `geoId` enviado não limita o resultado.
- `POST locations/v2/list-nearby`, a partir do primeiro lugar da lista e filtrado por tipo, devolve as posições de lugares próximos.
- A lista mostra todos; o mapa marca só os que têm posição (de 13 a 30 por busca nos testes), concentrados em volta do primeiro.
- Endereço exigiria mais uma requisição por lugar. Endereço, telefone e site ficam ausentes, e o card leva à página do Tripadvisor.
- Erros também chegam com HTTP 200; por isso toda resposta é validada.

**Terra em números:** 1.000 itens grátis uma única vez, depois US$ 0,015 por item na primeira faixa. Com 20 itens por página, a cota grátis cobre 50 páginas, e cada página seguinte custa US$ 0,30. A busca por área tem limite de 1 requisição por segundo, e a versão com dados completos só devolve lugares previamente liberados na conta. Combina mal com mapa de navegação livre.

**Conteúdo do Tripadvisor:** os termos da Terra só permitem guardar o identificador e exigem que nome, foto e quantidade de avaliações apontem para o Tripadvisor. O travel-advisor da RapidAPI é publicado por terceiro ("apidojo"), e não foi verificado se ele tem licença. Seguimos as regras oficiais por cautela (D-07).

Fontes:
[travel-advisor](https://rapidapi.com/apidojo/api/travel-advisor) ·
[planos da travel-advisor](https://rapidapi.com/apidojo/api/travel-advisor/pricing) ·
[FoodKit](https://www.foodkit.io/restaurant-api-developers) ·
[migração da Content API](https://docs.terra.tripadvisor.com/docs/faq) ·
[preços da Terra](https://docs.terra.tripadvisor.com/docs/usage-based-pricing) ·
[limites](https://docs.terra.tripadvisor.com/docs/rate-limits) ·
[busca por área](https://docs.terra.tripadvisor.com/reference/locationsnearbyget) ·
[cache](https://docs.terra.tripadvisor.com/docs/caching-policy) ·
[links](https://docs.terra.tripadvisor.com/docs/linking-policy) ·
[OpenFreeMap](https://openfreemap.org/) ·
[busca de cidades do Open-Meteo](https://open-meteo.com/en/docs/geocoding-api) ·
[termos do Open-Meteo](https://open-meteo.com/en/terms) ·
[regras do Nominatim](https://operations.osmfoundation.org/policies/nominatim/) ·
[clima atual](https://openweathermap.org/current) ·
[preços da OpenWeather](https://openweathermap.org/price)

# 15. Segurança

Todos os itens são **[PROPOSTA]**.

| Tema | Medida |
| --- | --- |
| Chaves RapidAPI e OpenWeather | Só no servidor, em módulos com `server-only`; nunca com prefixo `NEXT_PUBLIC_` |
| Uso abusivo | Limite por IP na hospedagem, que contém rajadas mas não garante a cota mensal. Contador em memória não basta com várias instâncias |
| Chamadas indevidas a outros endereços | Hosts dos provedores fixos no código; o cliente nunca envia URL |
| Conteúdo externo | React escapa textos; URLs limitadas a http(s); sem HTML bruto |
| Cabeçalhos | CSP com nonce por requisição (por isso as páginas são dinâmicas), com conexões só para o próprio app, o mapa e a busca de cidades, `nosniff`, `Referrer-Policy`, e geolocalização só para a própria origem |
| Privacidade | Coordenada do usuário não é gravada; logs sem parâmetros de localização. A área visível é enviada ao provedor, e a página de privacidade informa isso |
| Dependências | Lockfile, atualização automática e auditoria no CI |

# 16. Testes

| Tipo | Ferramenta | Alvo |
| --- | --- | --- |
| Unitário | Vitest | Normalizadores, filtro, validação, reducer |
| Componentes e hooks | Vitest e Testing Library | Estados, teclado, cancelamento |
| Integração e API | Vitest e MSW | Rotas com provedor simulado |
| E2E | Playwright | UC-01 a UC-05, com provedor de exemplo, MapLibre real com estilo vazio e busca de cidades simulada |
| Acessibilidade | axe no Playwright | Tela em cada estado |
| Segurança | Vitest e script de CI | Chaves ausentes do pacote; URLs maliciosas |
| Desempenho | Lighthouse, medido localmente | RNF-11 |
| Permissões | — | Não há perfis; testa-se apenas a permissão de geolocalização |

O CI nunca chama provedores reais.

**Casos críticos obrigatórios**

1. A resposta de uma área antiga chega depois da nova e é ignorada.
2. A geolocalização é chamada uma vez, inclusive após novas renderizações.
3. Permissão negada mantém o app funcional.
4. Geolocalização tardia não desfaz a busca do usuário.
5. Digitação rápida gera uma consulta; Enter seleciona a sugestão ativa.
6. Mapa parado na mesma área não consulta de novo.
7. Nota 4,0 aparece com filtro "4 ou mais"; lugar sem nota não aparece.
8. Filtro de nota não gera requisição.
9. Lugar sem foto, telefone, site ou coordenadas não quebra a tela.
10. Item malformado é descartado sem perder os demais.
11. `javascript:` em website não vira link.
12. Cada erro do provedor vira o código correto da seção 12.
13. Falha no clima mantém lista e mapa.
14. Nenhuma chave privada aparece no pacote do navegador.
15. Área que cruza a linha de data é tratada.

# 17. Estrutura do projeto

O exemplo com `frontend/`, `backend/` e `database/` não se aplica: há uma aplicação e nenhum banco.

```
trip/
├── .github/workflows/ci.yml     Lint, tipos, testes e build
├── docs/
│   ├── SPECIFICATION.md         Este documento
│   ├── IMPLEMENTATION_PLAN.md   Fases e tarefas
│   └── adr/                     Decisões aprovadas
├── e2e/                         Testes Playwright
├── public/                      Imagem substituta e ícones
├── src/
│   ├── app/                     Rotas, layout e API; sem regra de negócio
│   │   ├── api/places/route.ts
│   │   ├── api/weather/route.ts
│   │   ├── privacy/page.tsx
│   │   ├── terms/page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/ui/           Peças genéricas: Rating, Select, Skeleton
│   ├── features/                Código por domínio
│   │   ├── explore/             Tela e reducer que unem os blocos
│   │   ├── destinations/        Busca e sugestões
│   │   ├── map/                 Único lugar que importa a biblioteca do mapa
│   │   ├── places/              Lista, card, filtros, hook e tipos
│   │   └── weather/             Exibição e hook
│   ├── hooks/                   Hooks genéricos: geolocalização e debounce
│   ├── server/                  Só servidor
│   │   ├── env.ts               Ambiente validado
│   │   ├── http/                Erros, timeout e logs
│   │   ├── places/              Porta e adaptadores
│   │   └── weather/             Porta e adaptador
│   └── lib/                     Funções puras e textos da interface
├── tests/                       Configuração, MSW e dados de exemplo
├── .env.example
├── CONTRIBUTING.md              Padrões de desenvolvimento
└── README.md
```

Cada feature guarda os hooks em `hooks/`. Isso cumpre R-26 (hooks separados dos componentes) sem um arquivo único que mistura assuntos. Docker não é necessário: não há serviço local para subir.

Padrões de código, Git, CI e secrets estão em [CONTRIBUTING.md](../CONTRIBUTING.md).

# 18. Backlog

As tarefas `T-xx` estão detalhadas, com ordem e dependências, em [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). Os critérios de aceite são os do RF indicado.

| Épico | História | Tarefas | Aceite | Depende de |
| --- | --- | --- | --- | --- |
| E1 Fundação | Como desenvolvedor, quero uma base verificada para evoluir com segurança | T-01 a T-06, T-16 | CI verde | D-02, D-09 |
| E2 Dados de lugares | Como visitante, quero dados confiáveis dos lugares da área | T-07 a T-11 | RF-05 | E1 |
| E3 Mapa | Como visitante, quero navegar e ver lugares no mapa | T-12 a T-15 | RF-03, RF-04 | E1; T-15 depende de E2 |
| E3 Mapa | Como visitante, quero começar perto de mim | T-14 | RF-02 | D-05 |
| E4 Lista | Como visitante, quero comparar lugares em cards | T-17, T-18 | RF-05, RF-08, RF-09 | E2 |
| E4 Lista | Como visitante, quero filtrar por tipo e nota | T-19 | RF-06, RF-07 | D-03 |
| E5 Destino | Como visitante, quero buscar uma cidade | T-20, T-21 | RF-01 | E3, D-01 |
| E6 Clima | Como visitante, quero ver o tempo da cidade buscada | T-22, T-23 | RF-10 | E5, D-04, D-08 |
| E7 Qualidade e publicação | Como operador, quero publicar com custo e risco sob controle | T-24 a T-29 | RNF-05 a RNF-08, RNF-11 | E1 a E5 |

# 19. MVP

| Classe | Itens | Justificativa |
| --- | --- | --- |
| Essencial | RF-01 a RF-09, RNF-01 a RNF-06, RNF-08, RNF-09 | "Nível 1", wireframe e requisitos detalhados; proteção de chaves é condição para publicar |
| Importante, depois | RF-10 | O próprio PDF chama de "nível extra" |
| Importante, depois | RNF-07 e RNF-11 completos | A base entra desde o início; a auditoria vem com a tela pronta |
| Melhorias futuras | Agrupar marcadores; URL compartilhável | Não estão no PDF; o agrupamento resolveria a sobreposição visível no wireframe |
| Depende de decisão | Segundo provedor (D-02), favoritos e contas (D-10) | Sem definição no PDF |

# 20. Riscos

| Tipo | Problema | Impacto | Prob. | Mitigação |
| --- | --- | --- | --- | --- |
| Integração | OpenFreeMap e Open-Meteo gratuitos não garantem disponibilidade | Médio | Média | Lista funciona sem o mapa; trocar o endereço do estilo ou da busca em um só arquivo |
| Técnico | Muitos marcadores com foto deixam o mapa lento | Médio | Média | Limitar itens, memoizar, medir; agrupar se preciso |
| Técnico | Ferramentas de lint ainda não aceitam TypeScript 7 | Baixo | Alta | Fixar TypeScript abaixo de 6.1, limite atual do `typescript-eslint` |
| Negócio | O Open-Meteo gratuito só aceita uso não comercial | Médio, se houver anúncios ou venda | Baixa | Contratar o plano pago ou trocar o serviço antes disso |
| Negócio | Nome e marca iguais ou próximos aos do Tripadvisor | Alto, se público | Média | Nome próprio e aviso de projeto independente (D-07) |
| Negócio | Custo por uso nos provedores | Alto | Média | Cotas, alertas e limite por IP |
| Segurança | Chave paga exposta | Alto | Baixa com a arquitetura | Servidor e teste no CI |
| Segurança | Terceiros usam `/api/places` como proxy gratuito | Médio | Média | Limite por IP, área máxima |
| Integração | travel-advisor muda, sai do ar ou não tem licença | Alto | Média | Porta, validação, dados de exemplo, T-02 antes de tudo |
| Escalabilidade | Cota esgota com poucos usuários, sem cache permitido | Alto | Alta em plano grátis | Reduzir chamadas; mostrar 503 claro; modo de exemplo |

# 21. DECISÕES NECESSÁRIAS

**Decididas em 25/12/2026:** D-02, D-09 e D-12. **Em 27/12/2026:** D-13. **Em 28/12/2026:** D-11. As demais têm um padrão recomendado que pode ser adotado e trocado depois.

### D-01 Consultar a cada tecla ou após uma pausa?

- **Importa porque** o PDF pede interação "a cada `onKeyDown`", mas esse evento ocorre antes de o texto mudar e dispara até com setas e Shift.
- **Opções:** (a) literal, com consultas atrasadas em uma letra e mais custo; (b) mudança de valor com pausa de 300 ms, e `onKeyDown` para o teclado.
- **Adotado, por recomendação:** (b).

### D-02 De onde virão os dados de lugares?

- **Importa porque** a API principal não foi testada com chave e a secundária do PDF não existe mais no link indicado.
- **Opções:** (a) travel-advisor na RapidAPI, fiel ao PDF, com licença incerta; (b) Terra, oficial, porém paga e limitada para navegação livre; (c) Google Places, um fornecedor a menos, mas sem link do Tripadvisor (R-09) e com custo próprio; (d) só dados de exemplo, sem custo, mas não é um guia real.
- **Decisão:** (a), no plano gratuito (500 requisições por mês, com bloqueio ao atingir o limite), e dados de exemplo para testes e demonstração. T-02 confirmou que é viável, com as limitações da seção 14. Se a API mudar de novo, a alternativa é o Google Places.

### D-03 "Acima ★★★★" inclui a nota 4,0? Quais são as opções?

- **Importa porque** muda os resultados; o PDF mostra um único exemplo.
- **Opções:** (a) 4,0 ou mais; (b) estritamente acima, que esconde lugares com exatamente 4,0.
- **Adotado, por recomendação:** (a), com "Todas", "3 ou mais", "4 ou mais" e "4,5 ou mais".

### D-04 Que clima mostrar, e onde?

- **Importa porque** o clima não aparece no wireframe, e "tempo" pode ser atual ou previsão.
- **Opções:** (a) clima atual no header; (b) atual no topo da lista; (c) previsão de vários dias, com mais espaço e outro endpoint.
- **Adotado, por recomendação:** (b), sem competir com a busca. O endpoint do PDF (`/find`) sugere clima atual.

### D-05 Onde o mapa abre sem geolocalização?

- **Importa porque** muita gente nega a permissão.
- **Opções:** (a) Belo Horizonte, exemplo do wireframe; (b) outra cidade; (c) mapa amplo pedindo uma busca, sem gastar cota.
- **Adotado, por recomendação:** (a).

### D-06 Como fica no celular?

- **Importa porque** o PDF só mostra desktop, e duas colunas não cabem em tela pequena.
- **Opções:** (a) só desktop; (b) mapa em cima e lista embaixo; (c) alternar entre lista e mapa.
- **Adotado, por recomendação:** (c). Mantém cada bloco utilizável.

### D-07 Qual será o nome público?

- **Importa porque** o PDF alterna "Trip Advisor" e "Travel Advisor", e o primeiro é marca de terceiro.
- **Opções:** (a) "Travel Advisor", como no wireframe; (b) nome próprio; (c) manter privado.
- **Recomendação:** (a) durante o desenvolvimento e (b) antes de divulgar, com aviso de independência e revisão dos termos de uso dos dados.

### D-08 Clima pela RapidAPI ou direto na OpenWeather?

- **Importa porque** o PDF indica a RapidAPI, mas a fonte original tem plano gratuito documentado.
- **Opções:** (a) RapidAPI, uma chave só, com intermediário; (b) direta, uma chave a mais e documentação oficial.
- **Adotado, por recomendação:** (b). Sem a chave, o servidor usa dados de exemplo.

### D-09 Quem cria e paga as contas?

- **Importa porque** são necessárias chaves da RapidAPI e da OpenWeather, e o uso pode gerar cobrança.
- **Opções:** (a) criar as contas agora, com teto de gasto; (b) começar com dados de exemplo e adiar as chaves de dados.
- **Decisão:** (b). A chave da RapidAPI é necessária em T-02 e T-09. O Google deixou de ser usado (D-13).

### D-10 Haverá contas, favoritos ou roteiros?

- **Importa porque** "guia para viagens" pode sugerir isso, mas nada é descrito. Exigiria login, banco e regras de privacidade.
- **Opções:** (a) não; (b) favoritos no navegador; (c) contas completas.
- **Recomendação:** (a).

### D-11 Onde publicar?

- **Importa porque** define o limite por IP e os logs.
- **Opções:** (a) Vercel, com suporte direto a Next.js e limite por IP na plataforma; (b) servidor próprio, com mais operação; (c) só local.
- **Decisão, em 28/12/2026:** (a), no plano gratuito, com 15 buscas a cada 10 minutos por IP. Passos em [DEPLOYMENT.md](DEPLOYMENT.md).

### D-12 Branch principal: `main` ou `master`?

- **Importa porque** o repositório começou em `master`, enquanto `main` é o padrão atual do GitHub, e o CI depende do nome.
- **Decisão:** `main`.

### D-13 Google Maps ou mapa aberto?

- **Importa porque** o PDF pede Google Maps (R-14), a biblioteca dele (R-17) e uma chave (R-20), mas a chave exige um cartão de crédito, que o responsável decidiu não cadastrar. Sem ela, o mapa abre só em modo de desenvolvimento e a busca de cidades não funciona.
- **Opções:** (a) Google Maps, fiel ao PDF, com cartão; (b) OpenFreeMap, com dados do OpenStreetMap, e Open-Meteo para as cidades, sem chave nem cartão.
- **Decisão:** (b). **É um desvio do PDF:** R-14, R-17 e R-20 não são cumpridos ao pé da letra. A navegação, os marcadores e a busca continuam iguais.
- **Descartados:** Nominatim, que proíbe sugestões durante a digitação, e Photon, que não tem nomes em português.
- **Limitação:** a busca segue o nome oficial em português. "Nova Iorque" encontra a cidade americana; "Nova York", não.

# 22. Roadmap de implementação

```mermaid
flowchart LR
  F0[0 Preparação] --> F1[1 Fundação]
  F1 --> F2[2 Dados]
  F1 --> F3[3 Mapa]
  F2 --> F4[4 Lista e filtros]
  F3 --> F5[5 Destino]
  F4 --> MVP((MVP))
  F5 --> MVP
  MVP --> F6[6 Clima]
  MVP --> F7[7 Qualidade]
  F6 --> F8[8 Publicação]
  F7 --> F8
```

O detalhamento está em [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

---

## Matriz de rastreabilidade

| PDF | Funcionalidade | Regras | API / Frontend | Aceite | Tarefa |
| --- | --- | --- | --- | --- | --- |
| R-01, R-31 | Todas | — | Hooks (seção 13) | RNF-03 | T-04 |
| R-02 | — | — | `Header` | Nome visível | T-12 |
| R-03, R-22, R-23 | RF-01 | RN-01 a 03 | `SearchBox`, `useDestinationSuggestions` | RF-01 | T-20, T-21 |
| R-04, R-05 | RF-06 | RN-15, 16 | `PlaceFilters` | RF-06 | T-19 |
| R-06 | RF-07 | RN-17, 18 | `PlaceFilters` | RF-07 | T-19 |
| R-07, R-28 | RF-05 | RN-07, 09, 10 | `/api/places`, `usePlaces`, `PlaceList` | RF-05 | T-10, T-11, T-18 |
| R-08 | RF-08 | RN-12, 19 | `PlaceCard` | RF-08 | T-16, T-17 |
| R-09 | RF-09 | RN-20 | `PlaceCard` | RF-09 | T-17 |
| R-10 | RF-04 | RN-10 a 12 | `PlaceMarker` | RF-04 | T-15 |
| R-11, R-14, R-19 | RF-03 | RN-07, 08 | `MapPanel` | RF-03 | T-13 |
| R-12 | RF-05 | RN-13 a 15 | `/api/places` | RF-05 | T-07 a T-10 |
| R-13 | RF-10 | RN-21, 22 | `/api/weather`, `useWeather` | RF-10 | T-22, T-23 |
| R-15 | Conjunto | — | Tela `/` | UC-01 a 05 | T-26 |
| R-16, R-18, R-21 | — | — | Base do projeto | RNF-01 | T-03 |
| R-17 | RF-03, RF-04 | — | `features/map` | RNF-04 | T-13 |
| R-20, R-29 | — | — | Ambiente | Chaves validadas; R-20 dispensado (D-13) | T-01, T-02 |
| R-24 | — | RN-10 | `PlacesPanel`, `MapPanel` | Duas colunas | T-12 |
| R-25 | — | — | `components/ui` | RNF-02 | T-16 |
| R-26 | — | — | `hooks/` | RNF-03 | T-04 |
| R-27 | RF-02 | RN-04 a 06 | `useGeolocation` | RF-02 | T-14 |
| R-30 | — | — | Porta `PlacesProvider` | D-02 | T-07 |

## Verificação final

**"Quais requisitos do PDF ainda não possuem uma implementação ou representação clara na arquitetura proposta?"**

Sem implementação possível como escrito:

1. **R-30, FoodKit.io:** o link retorna 404. A arquitetura aceita um segundo provedor, mas nenhum foi escolhido (D-02).

Representados, mas com definição em aberto:

2. **R-13, clima:** falta decidir conteúdo e posição (D-04), e a recomendação troca a RapidAPI pela OpenWeather direta (D-08).
3. **R-06, avaliação:** faltam o limite exato e as opções (D-03).
4. **R-12, lugares:** contrato definido, mas a resposta real ainda não foi vista (T-02).

Atendidos de forma diferente do texto:

5. **R-22:** consulta por pausa na digitação, não por `onKeyDown` (D-01).
6. **R-27:** array vazio, em vez de "sem dependency array".
7. **R-19:** `onIdle`, porque `onChange` não existe na biblioteca pedida.
8. **R-26:** hooks em pastas por domínio, em vez de um único arquivo.

Todos os demais têm funcionalidade, representação técnica e tarefa associadas.
