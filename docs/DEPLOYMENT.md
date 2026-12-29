# Publicação na Vercel

Decisão D-11. A ordem importa: o app entra no ar com dados de exemplo, e os dados reais só são ligados depois que o limite de buscas estiver testado.

O plano gratuito (Hobby) é para uso pessoal e não comercial.

## 1. Criar o projeto

1. Na Vercel, importe o repositório `Advisor` do GitHub. O Next.js é reconhecido sozinho; não mude os comandos.
2. Não cadastre nenhuma variável ainda. Sem elas, lugares e clima usam dados de exemplo.
3. Publique.

A partir daqui, todo merge na `main` publica em produção, e cada pull request ganha um endereço de teste.

## 2. Limitar as buscas por visitante

Cada busca gasta 2 das 500 requisições mensais. A regra aceita 15 buscas a cada 10 minutos por endereço IP e responde 429 às demais, antes de chegarem ao app. O plano gratuito permite uma única regra desse tipo por projeto.

```bash
vercel link
vercel firewall rules add "Limit place searches" \
  --description "Each search spends 2 of the 500 monthly requests" \
  --condition '{"type":"path","op":"eq","value":"/api/places"}' \
  --action rate_limit \
  --rate-limit-window 600 \
  --rate-limit-requests 15 \
  --rate-limit-keys ip \
  --yes
vercel firewall diff
vercel firewall publish
```

Também pode ser criada no site, em **Firewall** do projeto.

Teste ainda com dados de exemplo, trocando o endereço. As primeiras respostas devem ser `200` e as últimas, `429`:

```bash
for i in $(seq 18); do
  curl -s -o /dev/null -w '%{http_code}\n' \
    'https://SEU-ENDERECO/api/places?category=hotels&south=-19.95&west=-43.96&north=-19.91&east=-43.91'
done
```

### O que o limite não resolve

- Ele protege contra rajadas, não garante a cota do mês: um visitante insistente ainda poderia gastar tudo em cerca de 3 horas.
- A contagem é separada por região da Vercel.
- O plano da RapidAPI bloqueia ao chegar a 500, então não há cobrança. O app avisa que o limite foi atingido até a cota renovar.

## 3. Ligar os dados reais

Cadastre só no ambiente **Production**, para que os endereços de teste não gastem a cota. O comando pede o valor sem gravá-lo no histórico do terminal.

```bash
vercel env add RAPIDAPI_KEY --environment production --sensitive
vercel env add OPENWEATHER_API_KEY --environment production --sensitive
vercel env add PLACES_PROVIDER --environment production --value rapidapi --no-sensitive
```

Variáveis só valem para publicações novas: em **Deployments**, use **Redeploy** na última.

## 4. Conferir

- A lista mostra lugares reais e o clima não diz "dados de exemplo".
- Buscar uma cidade, mover o mapa e usar "Buscar nesta área".
- Abrir no celular e permitir a localização.
- Em **Logs**, as entradas `api_request` têm `"provider":"travel-advisor"` e nenhuma coordenada.

## Se algo der errado

- **Versão com defeito:** em **Deployments**, use **Instant Rollback** para voltar à anterior.
- **Cota acabando:** remova `PLACES_PROVIDER` e publique de novo para voltar aos dados de exemplo.
- **Chave exposta:** apague-a no serviço de origem, crie outra, atualize a variável e publique de novo.
