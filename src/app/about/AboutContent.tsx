
"use client";

import Link from "next/link";
import { useState } from "react";
import { siteConfig } from "@/config/site";

type Language = "en" | "am" | "om";

const content = {
  en: {
    title: "About Us",
    subtitle: "Making special moments more memorable.",
    intro:
      "Welcome to KIDO Flowers & Gifts Shop. We believe that thoughtful gifts and beautiful flowers are meaningful ways to express love, appreciation, and happiness.",
    heading: "What We Offer",
    offer:
      "Explore our collection of flowers, surprise packages, and decorations. Our website helps you discover available options, view their descriptions and prices, and choose something meaningful for someone special.",
    heading2: "How to Order",
    order:
      "When you find something you like, use the order option to contact us through Telegram. You can share your preferred package and discuss your order directly with us.",
    heading3: "Our Location",
    location:
      "KIDO Flowers & Gifts Shop is based in Harar, Ethiopia. We welcome you to explore our collection and get in touch with us.",
    contact: "Contact Us",
    explore: "Explore Packages",
    home: "Home",
    privacy: "Privacy Policy",
    rights: "All rights reserved.",
  },
  am: {
    title: "ስለ እኛ",
    subtitle: "ልዩ ጊዜዎችን የበለጠ የማይረሱ ማድረግ።",
    intro:
      "እንኳን ወደ ኪዶ አበባ እና ስጦታ መሸጫ በደህና መጡ። ስጦታዎችና ውብ አበቦች ፍቅርን፣ አድናቆትን እና ደስታን ለመግለጽ ትርጉም ያላቸው መንገዶች እንደሆኑ እናምናለን።",
    heading: "የምናቀርባቸው አማራጮች",
    offer:
      "የአበባ፣ የሰርፕራይዝ ስጦታ ፓኬጆች እና የማስዋቢያ አማራጮቻችንን ይመልከቱ። ድረ-ገጻችን ያሉትን አማራጮች እንዲያዩ፣ መግለጫዎቻቸውንና ዋጋዎቻቸውን እንዲያነቡ ይረዳዎታል።",
    heading2: "እንዴት ማዘዝ ይቻላል?",
    order:
      "የወደዱትን አማራጭ ሲያገኙ በቴሌግራም ለማግኘት የማዘዣ አማራጩን ይጠቀሙ። የመረጡትን ፓኬጅ በመግለጽ ትዕዛዝዎን በቀጥታ ከእኛ ጋር ማወያየት ይችላሉ።",
    heading3: "አድራሻችን",
    location:
      "ኪዶ አበባ እና ስጦታ መሸጫ በሐረር፣ ኢትዮጵያ ይገኛል። አማራጮቻችንን ይመልከቱና ያግኙን።",
    contact: "ያግኙን",
    explore: "የስጦታ አማራጮችን ይመልከቱ",
    home: "መነሻ",
    privacy: "የግላዊነት ፖሊሲ",
    rights: "መብቱ በሕግ የተጠበቀ ነው።",
  },
  om: {
    title: "Waa'ee Keenya",
    subtitle: "Yeroo addaa yaadatamuu danda'u gochuu.",
    intro:
      "Baga gara Suuqii Kennaa fi Abaaboo KIDO dhuftan. Kennaawwan yaadannoo gaarii fi abaaboon bareedaan jaalala, galata fi gammachuu ibsuuf karaa hiika qabuudha.",
    heading: "Waan Dhiyeessinu",
    offer:
      "Abaaboo, paakajiiwwan kennaa ajaa'ibaa fi miidhagina bakka adda addaa keenya ilaalaa. Marsariitiin keenya filannoowwan jiran, ibsa isaanii fi gatii isaanii akka ilaaltan isin gargaara.",
    heading2: "Akkamitti Ajajuu Dandeessu",
    order:
      "Yeroo waan jaallattan argattan, karaa Telegram nu qunnamuuf filannoo ajajaa fayyadamaa. Paakajii filattan nuuf ibsuudhaan ajaja keessan kallattiidhaan nu waliin mari'achuu dandeessu.",
    heading3: "Bakka Keenya",
    location:
      "Suuqiin Kennaa fi Abaaboo KIDO Harar, Itoophiyaa keessatti argama. Filannoowwan keenya ilaalaa, nu qunnamaa.",
    contact: "Nu Qunnamaa",
    explore: "Paakajii Ilaalaa",
    home: "Mana",
    privacy: "Imaammata Dhuunfaa",
    rights: "Mirgi isaa seeraan eegamaadha.",
  },
};

export default function AboutContent() {
  const [language, setLanguage] = useState<Language>("en");
  const t = content[language];

  return (
    <main className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-5 py-5 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <img
              src={siteConfig.logoUrl}
              alt={siteConfig.name[language]}
              className="w-11 h-11 object-contain rounded-lg"
            />
            <span className="text-xl font-bold text-green-800">
              {siteConfig.name[language]}
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <select
              value={language}
              onChange={(e) =>
                setLanguage(e.target.value as Language)
              }
              aria-label="Select language"
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white text-sm"
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
              <option value="om">Afaan Oromo</option>
            </select>

            <Link
              href="/"
              className="text-sm font-medium text-green-700 hover:underline"
            >
              {t.home}
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-green-800 text-white px-5 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <p className="text-sm uppercase tracking-widest text-green-200 mb-4">
            KIDO FLOWERS & GIFTS
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mb-5">
            {t.title}
          </h1>

          <p className="text-lg md:text-xl text-green-100">
            {t.subtitle}
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-5 py-14 space-y-10">
        <p className="text-lg leading-8 text-gray-700">
          {t.intro}
        </p>

        <div>
          <h2 className="text-2xl font-bold text-green-800 mb-3">
            {t.heading}
          </h2>
          <p className="text-gray-600 leading-8">
            {t.offer}
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-green-800 mb-3">
            {t.heading2}
          </h2>
          <p className="text-gray-600 leading-8">
            {t.order}
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-green-800 mb-3">
            {t.heading3}
          </h2>
          <p className="text-gray-600 leading-8">
            {t.location}
          </p>
        </div>

        <div className="flex flex-wrap gap-4 pt-4">
          <Link
            href="/#collections"
            className="bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-lg font-semibold transition"
          >
            {t.explore}
          </Link>

          <Link
            href="/contact"
            className="border border-green-700 text-green-800 hover:bg-green-50 px-6 py-3 rounded-lg font-semibold transition"
          >
            {t.contact}
          </Link>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-300 text-center py-6 px-5">
        <div className="flex flex-wrap justify-center gap-5 mb-4 text-sm">
          <Link href="/" className="hover:text-white">
            {t.home}
          </Link>
          <Link href="/contact" className="hover:text-white">
            {t.contact}
          </Link>
          <Link href="/privacy-policy" className="hover:text-white">
            {t.privacy}
          </Link>
        </div>

        <p className="text-sm">
          © {new Date().getFullYear()} {siteConfig.name[language]}.{" "}
          {t.rights}
        </p>
      </footer>
    </main>
  );
}
