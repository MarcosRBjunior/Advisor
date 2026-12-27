import type { Metadata } from "next";

import { ExternalLink } from "@/components/ui/ExternalLink";

export const metadata: Metadata = {
  title: "Termos de uso | Travel Advisor",
  description: "Condições de uso do Travel Advisor.",
};

export default function TermsPage() {
  return (
    <>
      <h1>Termos de uso</h1>
      <p>Atualizado em 27 de dezembro de 2026.</p>

      <h2>Sobre o app</h2>
      <p>
        O Travel Advisor é um projeto de portfólio, gratuito e independente. Ele
        não pertence ao Tripadvisor, à OpenWeather nem aos serviços de mapa, e
        não é patrocinado ou aprovado por essas empresas. As marcas citadas são
        de seus donos.
      </p>

      <h2>Informações exibidas</h2>
      <p>
        Lugares, notas, endereços, telefones e clima vêm de outros serviços e
        podem estar errados ou desatualizados. Confirme com o estabelecimento
        antes de viajar, reservar ou comprar. Alguns lugares podem ser fictícios
        enquanto o app usa dados de exemplo.
      </p>

      <h2>Serviços de terceiros</h2>
      <p>
        O mapa é do{" "}
        <ExternalLink href="https://openfreemap.org/">OpenFreeMap</ExternalLink>
        , com dados do{" "}
        <ExternalLink href="https://www.openstreetmap.org/copyright">
          OpenStreetMap
        </ExternalLink>
        . A busca de cidades é do{" "}
        <ExternalLink href="https://open-meteo.com/">Open-Meteo</ExternalLink>,
        com dados do{" "}
        <ExternalLink href="https://www.geonames.org/">GeoNames</ExternalLink>,
        sob a licença{" "}
        <ExternalLink href="https://creativecommons.org/licenses/by/4.0/deed.pt-br">
          CC BY 4.0
        </ExternalLink>
        . Os links dos lugares levam a sites que não controlamos.
      </p>

      <h2>Uso permitido</h2>
      <p>
        Não use o app para copiar dados em massa, sobrecarregar o serviço ou
        contornar seus limites.
      </p>

      <h2>Disponibilidade</h2>
      <p>
        O app é oferecido como está, sem garantia de funcionamento contínuo, e
        pode mudar ou sair do ar a qualquer momento.
      </p>
    </>
  );
}
