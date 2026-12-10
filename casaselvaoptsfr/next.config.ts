import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // El endpoint del chat lee el prompt y la base de conocimiento desde assets/agent/.
  outputFileTracingIncludes: {
    "/api/chat": ["./assets/agent/**/*"],
  },
};

export default withNextIntl(nextConfig);
