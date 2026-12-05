// Importa apenas o tipo da configuração, para o editor ajudar com autocomplete.
import type { NextConfig } from "next";

// Arquivo de configuração do Next.js. Tudo aqui é opcional.
const nextConfig: NextConfig = {
  /* config options here */
  // Opções experimentais/avançadas do Next. Elas não são necessárias para
  // esta atividade e podem ser removidas sem afetar o funcionamento da página.
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Configura o Turbopack (o empacotador que roda o "npm run dev") para
  // processar arquivos .css com o plugin do Tailwind.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Exporta a configuração para o Next usar.
export default nextConfig;
