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
      <p>Atualizado em 26 de dezembro de 2026.</p>

      <h2>Sobre o app</h2>
      <p>
        O Travel Advisor é um projeto de portfólio, gratuito e independente. Ele
        não pertence ao Tripadvisor, ao Google nem à OpenWeather, e não é
        patrocinado ou aprovado por essas empresas. As marcas citadas são de
        seus donos.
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
        O mapa e a busca de cidades usam o Google Maps. Ao usar o app, você
        também concorda com os{" "}
        <ExternalLink href="https://maps.google.com/help/terms_maps/">
          Termos adicionais do Google Maps
        </ExternalLink>{" "}
        e com os{" "}
        <ExternalLink href="https://policies.google.com/terms">
          Termos de Serviço do Google
        </ExternalLink>
        , que fazem parte destes termos. Os links dos lugares levam a sites que
        não controlamos.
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
