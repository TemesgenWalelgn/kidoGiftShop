
"use client";

import Link from "next/link";
import { useState } from "react";
import { siteConfig } from "@/config/site";

type Language = "en" | "am" | "om";

const content = {
  en: {
    title: "Contact Us",
    subtitle: "We would love to hear from you.",
    intro:
      "Have a question about a flower arrangement, gift package, or order? Contact KIDO Flowers & Gifts Shop using any of the options below.",
    phone: "Call Us",
    telegram: "Telegram",
    social: "Follow Us",
    location: "Our Location",
    locationText: "Harar, Ethiopia",
    map: "View on Google Maps",
    home: "Home",
    about: "About Us",
    privacy: "Privacy Policy",
    hours: "For inquiries and orders, contact us through the channels below.",
  },
  am: {
    title: "ያግኙን",
    subtitle: "ከእርስዎ መስማት ደስ ይለናል።",
    intro:
      "ስለ አበባ፣ ስለ ስጦታ ፓኬጅ ወይም ስለ ትዕዛዝ ጥያቄ ካለዎት ከታች ባሉት አማራጮች ያግኙን።",
    phone: "በስልክ ያግኙን",
    telegram: "ቴሌግራም",
    social: "በማህበራዊ ሚዲያ ይከተሉን",
    location: "አድራሻችን",
    locationText: "ሐረር፣ ኢትዮጵያ",
    map: "በጉግል ካርታ ይመልከቱ",
    home: "መነሻ",
    about: "ስለ እኛ",
    privacy: "የግላዊነት ፖሊሲ",
    hours: "ለጥያቄዎችና ለትዕዛዞች ከታች ባሉት አማራጮች ያግኙን።",
  },
  om: {
    title: "Nu Qunnamaa",
    subtitle: "Oduu keessan dhaga'uun nu gammachiisa.",
    intro:
      "Waa'ee abaaboo, paakajii kennaa ykn ajaja gaaffii qabduu? Karaa armaan gadiitiin Suuqii Kennaa fi Abaaboo KIDO qunnamaa.",
    phone: "Bilbilaan Nu Qunnamaa",
    telegram: "Telegram",
    social: "Miidiyaa Hawaasaa Keessatti Nu Hordofaa",
    location: "Bakka Keenya",
    locationText: "Harar, Itoophiyaa",
    map: "Google Maps Irratti Ilaalaa",
    home: "Mana",
    about: "Waa'ee Keenya",
    privacy: "Imaammata Dhuunfaa",
    hours: "Gaaffii fi ajajaaf karaa armaan gadiitiin nu qunnamaa.",
  },
};

export default function ContactPage() {
  const [language, setLanguage] = useState<Language>("en");
  const t = content[language];

  const phoneUrl = `tel:${siteConfig.phoneRaw}`;
  const telegramUrl = `https://t.me/${siteConfig.telegramUsername}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${siteConfig.mapSearchQuery}`;

  return (
    <main className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-5 py-5 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-xl font-bold text-green-800">
            {siteConfig.name[language]}
          </Link>

          <div className="flex items-center gap-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label="Select language"
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white text-sm"
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
              <option value="om">Afaan Oromo</option>
            </select>

            <Link href="/" className="text-sm font-medium text-green-700 hover:underline">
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

          <p className="text-lg text-green-100">
            {t.subtitle}
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 py-14">
        <p className="text-center text-gray-600 leading-8 max-w-2xl mx-auto mb-12">
          {t.intro}
        </p>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
            <h2 className="text-xl font-bold text-green-800 mb-3">
              {t.phone}
            </h2>

            <a
              href={phoneUrl}
              className="text-lg text-gray-700 hover:text-green-700"
            >
              {siteConfig.phoneDisplay}
            </a>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
            <h2 className="text-xl font-bold text-green-800 mb-3">
              {t.telegram}
            </h2>

            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg text-green-700 hover:underline"
            >
              @{siteConfig.telegramUsername}
            </a>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
            <h2 className="text-xl font-bold text-green-800 mb-3">
              {t.social}
            </h2>

            <div className="flex flex-col gap-3">
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-700 hover:text-green-700"
              >
                Instagram
              </a>

              <a
                href={siteConfig.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-700 hover:text-green-700"
              >
                TikTok
              </a>

              <a
                href={siteConfig.telegramChannel}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-700 hover:text-green-700"
              >
                Telegram Channel
              </a>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
            <h2 className="text-xl font-bold text-green-800 mb-3">
              {t.location}
            </h2>

            <p className="text-gray-700 mb-3">
              {t.locationText}
            </p>

            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-700 hover:underline"
            >
              {t.map}
            </a>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-10">
          {t.hours}
        </p>
      </section>

      <footer className="bg-gray-900 text-gray-300 py-7 px-5">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-6 text-sm">
          <Link href="/" className="hover:text-white">
            {t.home}
          </Link>

          <Link href="/about" className="hover:text-white">
            {t.about}
          </Link>

          <Link href="/privacy-policy" className="hover:text-white">
            {t.privacy}
          </Link>
        </div>

        <p className="text-center text-xs text-gray-500 mt-5">
          © {new Date().getFullYear()} KIDO Flowers & Gifts Shop
        </p>
      </footer>
    </main>
  );
}
