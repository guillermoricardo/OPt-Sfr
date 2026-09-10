import type { Metadata } from "next";
import { Oswald, Lora } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import Script from "next/script";
import { routing } from "@/i18n/routing";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "../globals.css";

// Athelas y Mouse Deco (brand book) no están disponibles como webfonts libres.
// Se usan Oswald (display) y Lora (serif) como reemplazo temporal para el prototipo.
const heading = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
});

const body = Lora({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Casa Selva Sayulita",
  description:
    "Cabañas privadas de madera de parota en la selva de Sayulita, a 150 metros de la playa. Conecta con la naturaleza.",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale}>
      <body className={`${heading.variable} ${body.variable} antialiased`}>
        <NextIntlClientProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </NextIntlClientProvider>
        <Script
          defer
          src="https://app.relevanceai.com/embed/chat-bubble.js"
          strategy="lazyOnload"
          data-relevanceai-share-id="bcbe5a/85fab16b-2897-54ff-814b-aeb10ebc279b/299e2056-8e57-4b38-9e74-766acc5f8834"
          data-share-styles="hide_tool_steps=false&hide_file_uploads=false&hide_conversation_list=false&bubble_style=agent&primary_color=%23685FFF&bubble_icon=pd%2Fchat&input_placeholder_text=Type+your+message...&hide_logo=false&hide_description=false"
        />
      </body>
    </html>
  );
}
