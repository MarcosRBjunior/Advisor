import type { Metadata } from "next";

import { ExternalLink } from "@/components/ui/ExternalLink";

export const metadata: Metadata = {
  title: "Privacidade | Travel Advisor",
  description: "Quais dados o Travel Advisor usa, para quê e com quem.",
};

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacidade</h1>
      <p>Atualizado em 27 de dezembro de 2026.</p>
      <p>
        O Travel Advisor é um projeto de portfólio. Ele não tem cadastro, não
        exibe anúncios e não grava cookies próprios nem outros dados no seu
        navegador. Os serviços citados abaixo podem usar os deles.
      </p>

      <h2>Sua localização</h2>
      <p>
        Ao abrir o app, o navegador pergunta se você quer compartilhar sua
        localização. Ela serve só para centralizar o mapa perto de você. Se você
        negar, o mapa abre em Belo Horizonte e tudo continua funcionando. Você
        pode mudar essa permissão no navegador quando quiser.
      </p>
      <p>
        Não guardamos sua localização. Quando o mapa é centralizado em você, a
        área visível, que inclui o lugar onde você está, é enviada aos serviços
        que mostram o mapa e buscam os lugares.
      </p>

      <h2>O que é enviado a outros serviços</h2>
      <ul>
        <li>
          <strong>OpenFreeMap:</strong> desenha o mapa. Recebe a área visível e
          dados técnicos do seu navegador, como o endereço IP. Veja a{" "}
          <ExternalLink href="https://openfreemap.org/privacy/">
            política de privacidade do OpenFreeMap
          </ExternalLink>
          .
        </li>
        <li>
          <strong>Open-Meteo:</strong> recebe o texto digitado na busca de
          cidades e os mesmos dados técnicos. Veja os{" "}
          <ExternalLink href="https://open-meteo.com/en/terms">
            termos e a privacidade do Open-Meteo
          </ExternalLink>
          .
        </li>
        <li>
          <strong>Serviço de lugares, pela RapidAPI:</strong> recebe a área do
          mapa e o tipo de lugar. O pedido sai do nosso servidor, sem o seu
          endereço IP.
        </li>
        <li>
          <strong>OpenWeather:</strong> recebe a coordenada aproximada da cidade
          buscada, também pelo nosso servidor.
        </li>
        <li>
          <strong>Sites que hospedam as fotos:</strong> seu navegador baixa as
          imagens direto deles, que por isso recebem seu endereço IP.
        </li>
      </ul>

      <h2>Registros técnicos</h2>
      <p>
        Nosso servidor registra a rota acessada, o resultado e a duração de cada
        pedido, sem coordenadas nem texto buscado. A empresa que hospeda o app
        pode registrar também endereços IP, por segurança.
      </p>

      <h2>Contato</h2>
      <p>
        Dúvidas ou pedidos sobre seus dados podem ser feitos na{" "}
        <ExternalLink href="https://github.com/MarcosRBjunior/Advisor/issues">
          página do projeto no GitHub
        </ExternalLink>
        . Ela é pública, então não inclua informações pessoais.
      </p>
    </>
  );
}
