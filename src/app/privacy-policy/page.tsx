
"use client";

import Link from "next/link";
import { useState } from "react";

type Language = "en" | "am" | "om";

const content = {
  en: {
    title: "Privacy Policy",
    subtitle: "Your privacy matters to us.",
    updated: "Last updated: December 22, 2026",
    sections: [
      {
        title: "1. Introduction",
        text: "Welcome to KIDO Flowers & Gifts Shop. We respect your privacy and are committed to protecting information you share when using our website. This policy explains what information may be collected, how it is used, and how third-party services may process information.",
      },
      {
        title: "2. Information We Collect",
        text: "When you browse our website, our hosting and service providers may process technical information such as your IP address, browser type, device information, and pages requested. Our website also records basic usage counts, such as page views and clicks on order options. If you contact us or place an order through Telegram, you may voluntarily share your name, telephone number, delivery details, and messages with us through Telegram. This information is not submitted directly through an order form on our website.",
      },
      {
        title: "3. How We Use Information",
        text: "We use website information to operate and improve our website, understand basic website usage, maintain security, and display advertisements. Information you voluntarily send through Telegram may be used to respond to inquiries, discuss orders, and coordinate arrangements or deliveries.",
      },
      {
        title: "4. Cookies and Advertising",
        text: "Our website may use cookies and similar technologies for website functionality and advertising. We use Google AdSense, a Google advertising service. Google and its partners may use cookies or similar technologies to serve advertisements based on a visitor's previous visits to this website or other websites. These technologies may also be used to measure advertising performance and limit repeated advertisements. Visitors can manage Google's personalized advertising settings at adssettings.google.com. You can also manage cookies through your browser settings.",
      },
      {
        title: "5. Third-Party Services",
        text: "Our website uses third-party services to operate. These include Vercel for website hosting, Firebase for product information and basic website usage counters, Cloudinary for image delivery, Telegram for customer communication and orders, and Google AdSense for advertising. These providers may process information according to their own privacy policies and terms.",
      },
      {
        title: "6. Information Sharing",
        text: "We do not intentionally sell personal information that customers provide directly to us. Information may be processed by the service providers described in this policy to operate the website, provide image delivery, display advertisements, or support customer communication. Information you send through Telegram is also subject to Telegram's privacy policy. We may disclose information when required by applicable law.",
      },
      {
        title: "7. Data Security",
        text: "We take reasonable measures to protect information handled through our website. However, no internet transmission or electronic storage method can be guaranteed to be completely secure.",
      },
      {
        title: "8. Children's Privacy",
        text: "Our website is not intended to knowingly collect personal information from children without appropriate authorization. If you believe a child has provided personal information inappropriately, please contact us.",
      },
      {
        title: "9. Your Choices and Rights",
        text: "Depending on applicable laws, you may have rights to request access to, correction of, or deletion of personal information you have provided. You can also manage cookies through your browser settings and manage Google's personalized advertising settings through Google Ads Settings.",
      },
      {
        title: "10. Changes to This Policy",
        text: "We may update this Privacy Policy when our website, services, or applicable requirements change. Updates will be published on this page with a revised date.",
      },
      {
        title: "11. Contact Us",
        text: "For privacy-related questions or requests, please contact KIDO Flowers & Gifts Shop using the contact information published on our website.",
      },
    ],
    back: "Back to Home",
    contact: "Contact Us",
  },

  am: {
    title: "የግላዊነት ፖሊሲ",
    subtitle: "ግላዊነትዎ ለእኛ አስፈላጊ ነው።",
    updated: "የመጨረሻ የተዘመነበት፦ ታህሳስ 13፣ 2019",
    sections: [
      {
        title: "1. መግቢያ",
        text: "እንኳን ወደ KIDO አበባ እና ስጦታ መሸጫ በደህና መጡ። ግላዊነትዎን እናከብራለን። ይህ ፖሊሲ በድረ-ገጻችን ላይ ምን አይነት መረጃ ሊሰበሰብ እንደሚችል፣ እንዴት እንደምንጠቀምበት እና በሶስተኛ ወገን አገልግሎቶች እንዴት ሊሰራበት እንደሚችል ያብራራል።",
      },
      {
        title: "2. የምንሰበስበው መረጃ",
        text: "ድረ-ገጻችንን ሲጎበኙ የማስተናገጃ እና የአገልግሎት አቅራቢዎቻችን እንደ IP አድራሻ፣ የአሳሽ አይነት፣ የመሣሪያ መረጃ እና የተጎበኙ ገጾች ያሉ ቴክኒካዊ መረጃዎችን ሊያስኬዱ ይችላሉ። ድረ-ገጻችን እንደ የገጽ ጉብኝት እና የማዘዣ አማራጭ ጠቅታዎች ያሉ መሠረታዊ የአጠቃቀም ቆጠራዎችን ይመዘግባል። በቴሌግራም ሲያገኙን ወይም ትዕዛዝ ሲያቀርቡ ስምዎን፣ ስልክ ቁጥርዎን፣ የማድረሻ መረጃዎን እና መልዕክቶችን በፈቃደኝነት ሊያጋሩን ይችላሉ። እነዚህ መረጃዎች በድረ-ገጻችን የትዕዛዝ ቅጽ አይላኩም።",
      },
      {
        title: "3. መረጃን የምንጠቀምበት መንገድ",
        text: "የድረ-ገጽ መረጃዎችን ድረ-ገጻችንን ለማስኬድና ለማሻሻል፣ መሠረታዊ የአጠቃቀም መረጃን ለመረዳት፣ ደህንነትን ለመጠበቅ እና ማስታወቂያዎችን ለማሳየት እንጠቀማለን። በቴሌግራም በፈቃደኝነት የሚልኩልንን መረጃ ለጥያቄዎች ምላሽ ለመስጠት፣ ትዕዛዞችን ለመወያየት እና ማድረሻዎችን ለማስተባበር ልንጠቀምበት እንችላለን።",
      },
      {
        title: "4. ኩኪዎች እና ማስታወቂያዎች",
        text: "ድረ-ገጻችን ለስራ አፈጻጸም እና ለማስታወቂያ ኩኪዎችን እና ተመሳሳይ ቴክኖሎጂዎችን ሊጠቀም ይችላል። Google AdSense የተባለውን የGoogle ማስታወቂያ አገልግሎት እንጠቀማለን። Google እና አጋሮቹ ጎብኚዎች ቀደም ሲል የጎበኟቸውን ድረ-ገጾች መሰረት በማድረግ ማስታወቂያ ለማሳየት ኩኪዎችን ወይም ተመሳሳይ ቴክኖሎጂዎችን ሊጠቀሙ ይችላሉ። በ adssettings.google.com የግል ማስታወቂያ ቅንብሮችን ማስተዳደር ይችላሉ። ኩኪዎችንም በአሳሽዎ ቅንብሮች ማስተዳደር ይችላሉ።",
      },
      {
        title: "5. የሶስተኛ ወገን አገልግሎቶች",
        text: "ድረ-ገጻችንን ለማስኬድ የሶስተኛ ወገን አገልግሎቶችን እንጠቀማለን። እነዚህም ለድረ-ገጽ ማስተናገድ Vercel፣ ለምርት መረጃ እና ለመሠረታዊ የአጠቃቀም ቆጠራዎች Firebase፣ ለምስል ማሳያ Cloudinary፣ ለደንበኛ ግንኙነትና ትዕዛዞች Telegram እና ለማስታወቂያ Google AdSense ያካትታሉ። እነዚህ አቅራቢዎች በራሳቸው የግላዊነት ፖሊሲዎች መሠረት መረጃን ሊያስኬዱ ይችላሉ።",
      },
      {
        title: "6. መረጃን ማጋራት",
        text: "ደንበኞች በቀጥታ የሚሰጡንን የግል መረጃ ለመሸጥ አላማ የለንም። ድረ-ገጻችንን ለማስኬድ፣ ምስሎችን ለማሳየት፣ ማስታወቂያዎችን ለማቅረብ እና ከደንበኞች ጋር ለመገናኘት ከላይ ከተጠቀሱት አገልግሎት አቅራቢዎች ጋር መረጃ ሊሰራ ይችላል። በቴሌግራም የሚልኩት መረጃ በቴሌግራም የግላዊነት ፖሊሲም ይመራል። በሚመለከተው ሕግ ሲጠየቅ መረጃ ልናጋራ እንችላለን።",
      },
      {
        title: "7. የመረጃ ደህንነት",
        text: "በድረ-ገጻችን የሚታዘዘውን መረጃ ለመጠበቅ ተገቢ እርምጃዎችን እንወስዳለን። ሆኖም ምንም የኢንተርኔት ስርጭት ወይም የኤሌክትሮኒክ ማከማቻ ዘዴ ሙሉ በሙሉ ደህንነቱ የተጠበቀ መሆኑን ማረጋገጥ አይቻልም።",
      },
      {
        title: "8. የህጻናት ግላዊነት",
        text: "ድረ-ገጻችን ያለ ተገቢ ፈቃድ ከህጻናት የግል መረጃ ለመሰብሰብ አልተዘጋጀም። ህጻን ተገቢ ባልሆነ መንገድ የግል መረጃ እንዳጋራ ካመኑ እባክዎ ያግኙን።",
      },
      {
        title: "9. የእርስዎ መብቶች",
        text: "በሚመለከተው ሕግ መሠረት የግል መረጃዎን ለማየት፣ ለማስተካከል ወይም እንዲሰረዝ ለመጠየቅ መብት ሊኖርዎት ይችላል። ኩኪዎችን በአሳሽዎ ቅንብሮች እና የGoogle የግል ማስታወቂያ ቅንብሮችን በGoogle Ads Settings ማስተዳደር ይችላሉ።",
      },
      {
        title: "10. የፖሊሲ ለውጦች",
        text: "ድረ-ገጻችን ወይም አገልግሎቶቻችን ሲቀየሩ ይህንን ፖሊሲ ልናዘምን እንችላለን። ለውጦቹ በዚህ ገጽ ላይ ከተዘመነ ቀን ጋር ይታተማሉ።",
      },
      {
        title: "11. ያግኙን",
        text: "ስለ ግላዊነት ጥያቄ ካለዎት በድረ-ገጻችን ላይ በታተመው የKIDO Flowers & Gifts Shop የመገናኛ መረጃ ያግኙን።",
      },
    ],
    back: "ወደ መነሻ ተመለስ",
    contact: "ያግኙን",
  },

  om: {
    title: "Imaammata Dhuunfaa",
    subtitle: "Dhuunfaa keessan nuuf barbaachisaa dha.",
    updated: "Guyyaa haaromfame: Mudde 22, 2026",
    sections: [
      {
        title: "1. Seensa",
        text: "Baga gara KIDO Flowers & Gifts Shop dhuftan. Dhuunfaa keessan ni kabajna. Imaammanni kun odeeffannoo marsariitii keenya fayyadamtan yeroo walitti qabamuu danda'u, akkamitti akka itti fayyadamnu fi tajaajiloonni qaama sadaffaa akkamitti akka itti fayyadamuu danda'an ibsa.",
      },
      {
        title: "2. Odeeffannoo Walitti Qabnu",
        text: "Yeroo marsariitii keenya daawwattan, tajaajiloonni hosting fi tajaajila biroo odeeffannoo teeknikaa kan akka IP address, gosa browser, odeeffannoo meeshaa fi fuula daawwatame qindeessuu danda'u. Marsariitiin keenya lakkoofsa bu'uuraa kan akka daawwannaa fuulaa fi cuqaasuu filannoo ajajaa ni galmeessa. Yoo Telegram irratti nu qunnamtan ykn ajaja dhiyeessitan, maqaa, lakkoofsa bilbilaa, odeeffannoo geejjibaa fi ergaa fedhii keessaniin nuuf qooduu dandeessu. Odeeffannoon kun karaa unka ajajaa marsariitii keenyaatiin hin ergamu.",
      },
      {
        title: "3. Akkaataa Odeeffannoo Itti Fayyadamnu",
        text: "Odeeffannoo marsariitii hojii marsariitii keenyaaf, fooyyessuuf, itti fayyadama bu'uuraa hubachuuf, nageenya eeguuf fi beeksisa agarsiisuuf fayyadamna. Odeeffannoo isin Telegram irratti fedhii keessaniin nuuf ergitan gaaffii deebisuuf, ajaja irratti mari'achuuf fi geejjiba qindeessuuf fayyadamuu dandeenya.",
      },
      {
        title: "4. Cookies fi Beeksisa",
        text: "Marsariitiin keenya cookies fi teeknooloojiiwwan wal fakkaatan hojii marsariitii fi beeksisaaf fayyadamuu danda'a. Tajaajila beeksisa Google AdSense fayyadamna. Google fi michoonni isaa cookies ykn teeknooloojiiwwan wal fakkaatan fayyadamuun daawwannaa marsariitii duraanii irratti hundaa'anii beeksisa agarsiisuu danda'u. Filannoo beeksisa dhuunfaa keessanii adssettings.google.com irratti bulchuu dandeessu. Cookies browser keessan keessatti bulchuu dandeessu.",
      },
      {
        title: "5. Tajaajiloota Qaama Sadaffaa",
        text: "Marsariitii keenya hojjechiisuuf tajaajiloota qaama sadaffaa fayyadamna. Isaan keessaa Vercel hosting marsariitii, Firebase odeeffannoo oomishaa fi lakkoofsa itti fayyadama bu'uuraa, Cloudinary suuraa agarsiisuuf, Telegram qunnamtii maamilaa fi ajajaaf, akkasumas Google AdSense beeksisaaf ni dabalatu. Tajaajiloonni kun imaammata dhuunfaa fi haalota isaanii hordofuun odeeffannoo qindeessuu danda'u.",
      },
      {
        title: "6. Odeeffannoo Qooduu",
        text: "Odeeffannoo dhuunfaa maamiltoonni kallattiin nuuf kennan gurguruuf hin yaadnu. Marsariitii hojjechiisuuf, suuraa agarsiisuuf, beeksisa dhiyeessuuf fi maamiltoota waliin qunnamuuf odeeffannoon tajaajiloota armaan olitti ibsaman waliin qoodamuu ykn qindaa'uu danda'a. Odeeffannoon Telegram irratti ergitanis imaammata dhuunfaa Telegram jalatti ilaalama. Seeraan yoo dirqame odeeffannoo qooduu dandeenya.",
      },
      {
        title: "7. Nageenya Odeeffannoo",
        text: "Odeeffannoo marsariitii keenya irratti argamu eeguuf tarkaanfii madaalawaa fudhanna. Garuu nageenya guutuu mirkaneessuun hin danda'amu.",
      },
      {
        title: "8. Dhuunfaa Daa'immanii",
        text: "Marsariitiin keenya hayyama barbaachisaa malee daa'imman irraa odeeffannoo dhuunfaa walitti qabuuf hin qophoofne. Yoo daa'imni odeeffannoo dhuunfaa karaa sirrii hin taaneen kenne jettanii amantan, nu qunnamaa.",
      },
      {
        title: "9. Mirga Keessan",
        text: "Seera hojiirra jiru irratti hundaa'uun odeeffannoo dhuunfaa keessan argachuu, sirreessuu ykn haquuf gaafachuu dandeessu. Cookies browser keessan keessatti, akkasumas filannoo beeksisa dhuunfaa Google Ads Settings keessatti bulchuu dandeessu.",
      },
      {
        title: "10. Jijjiirama Imaammataa",
        text: "Marsariitii fi tajaajiloota keenya yeroo jijjiiraman imaammata kana haaromsuu dandeenya. Jijjiiramni fuula kana irratti guyyaa haaromfame waliin ni maxxanfama.",
      },
      {
        title: "11. Nu Qunnamaa",
        text: "Gaaffii dhuunfaa irratti odeeffannoo dabalataa argachuuf odeeffannoo quunnamtii KIDO Flowers & Gifts Shop marsariitii keenya irratti argamu fayyadamaa.",
      },
    ],
    back: "Gara Manaatti Deebi'i",
    contact: "Nu Qunnamaa",
  },
};

export default function PrivacyPolicyPage() {
  const [language, setLanguage] = useState<Language>("en");
  const page = content[language];

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
        <header className="mb-10 text-center">
          <div className="mb-4 inline-flex rounded-full bg-[var(--event-soft)] px-4 py-2 text-sm font-semibold text-[var(--event-primary)]">
            KIDO Flowers & Gifts Shop
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
            {page.title}
          </h1>

          <p className="mt-3 text-[var(--text-secondary)]">
            {page.subtitle}
          </p>

          <p className="mt-3 text-xs text-[var(--text-muted)]">
            {page.updated}
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {(["en", "am", "om"] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  language === lang
                    ? "bg-[var(--event-primary)] text-white shadow-md"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--event-primary)]"
                }`}
              >
                {lang === "en"
                  ? "English"
                  : lang === "am"
                    ? "አማርኛ"
                    : "Afaan Oromoo"}
              </button>
            ))}
          </div>
        </header>

        <article className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-10">
          <div className="space-y-9">
            {page.sections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-3 text-lg font-bold text-[var(--event-primary)] sm:text-xl">
                  {section.title}
                </h2>

                <p className="text-sm leading-8 text-[var(--text-secondary)] sm:text-base">
                  {section.text}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5">
            <p className="text-sm leading-7 text-[var(--text-secondary)]">
              Google Privacy Policy:{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--event-primary)] underline"
              >
                policies.google.com/privacy
              </a>
            </p>

            <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">
              Google advertising settings:{" "}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--event-primary)] underline"
              >
                adssettings.google.com
              </a>
            </p>

            <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">
              How Google uses information from partner sites:{" "}
              <a
                href="https://www.google.com/policies/privacy/partners/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--event-primary)] underline"
              >
                How Google uses partner-site information
              </a>
            </p>
          </div>
        </article>

        <footer className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm">
          <Link
            href="/"
            className="font-semibold text-[var(--event-primary)] hover:underline"
          >
            ← {page.back}
          </Link>

          <Link
            href="/contact"
            className="font-semibold text-[var(--text-secondary)] hover:text-[var(--event-primary)]"
          >
            {page.contact}
          </Link>
        </footer>
      </div>
    </main>
  );
}
