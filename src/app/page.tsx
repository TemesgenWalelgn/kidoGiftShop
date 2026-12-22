
"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { db } from "@/lib/firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  setDoc,
  increment
} from "firebase/firestore";

interface Product {
  id: string;
  title?: string;
  price: number | string;
  description: { am?: string; en?: string; om?: string };
  images: string[];
  imageUrl?: string;
  type: string;
  subCategory: string;
  flowerCount?: string | number;
  visible?: boolean;
  createdAt?: any;
}

interface TempSubCategory {
  id: string;
  type: string;
  enabled: boolean;
  order?: number;
  name: { am?: string; en?: string; om?: string };
}

type Language = "am" | "en" | "om";

const translations = {
  am: {
    collectionTitle: "የአማራጮቻችንን ይመልከቱ",
    collectionSubtitle: "ለልዩ ጊዜዎችዎ የተዘጋጁ ውብ ስጦታዎች",
    orderButton: "አሁኑኑ ይዘዙ",
    orderSuccess: "ትዕዛዝ ተልኳል!",
    footerContact: "እኛን ለማግኘት",
    footerAbout: "ስለ እኛ",
    footerPrivacy: "የግላዊነት ፖሊሲ",
    footerHome: "መነሻ",
    footerRights: "መብቱ በህግ የተጠበቀ ነው።",
    all: "ሁሉም",
    sort: "ደርድር",
    lowHigh: "ዋጋ: ከዝቅተኛ ወደ ከፍተኛ",
    highLow: "ዋጋ: ከፍተኛ ወደ ዝቅተኛ",
    newest: "አዲስ መጀመሪያ",
    oldest: "አሮጌ መጀመሪያ",
    items: "ዕቃዎች",
    loading: "እየተጫነ ነው...",
    emptyTitle: "በዚህ ምድብ ውስጥ ምንም ዕቃ የለም",
    emptyText: "እባክዎ ሌላ ምድብ ይምረጡ።",
    viewDetails: "ዝርዝር ይመልከቱ",
    photos: "ፎቶዎች",
    packagePrice: "የፓኬጁ ዋጋ",
    included: "የፓኬጁ ይዘት",
    noImage: "ምስል አልተገኘም",
    orderHint: "ትዕዛዝዎን በቴሌግራም ያስተላልፉ",
    heroButton: "አማራጮችን ይመልከቱ",
    orderPhrases: {
      surprise: "ዌብሳይታችሁ ላይ ካየሁት አስገራሚ ፓኬጅ ውስጥ ይሄንን ማዘዝ እፈልጋለው",
      flower: "ዌብሳይታችሁ ላይ ካየሁት የአበባ እቅፍ ውስጥ ይሄንን ማዘዝ እፈልጋለው",
      decoration: "ዌብሳይታችሁ ላይ ካየሁት የዲኮር ውስጥ ይሄንን ማዘዝ እፈልጋለው",
      default: "ዌብሳይታችሁ ላይ ካየሁት ፓኬጅ ውስጥ ይሄንን ማዘዝ እፈልጋለው"
    },
    callToAction: "አመሰግናለው",
    tabs: {
      surprise: "የሰርፕራይዝ ጥቅል",
      flower: "አበቦች",
      decoration: "የዲኮር ስራ"
    },
    subs: {
      flower: {
        all: "ሁሉም",
        wedding: "ሰርግ",
        shimigilina: "ሽምግልና",
        birthday: "ልደት",
        anniversery: "አንቨርሰሪ በዓል",
        graduation: "ምረቃ"
      },
      decoration: {
        all: "ሁሉም",
        birthday: "ልደት",
        shimigilina: "ሽምግልና",
        nika: "ኒካህ",
        wedding: "ሰርግ",
        babtaizm: "ጥምቀት",
        graduation: "ምረቃ"
      },
      surprise: {
        all: "ሁሉም",
        men: "ለወንዶች",
        women: "ለሴቶች",
        children: "ለህፃናት",
        father: "ለአባት",
        mother: "ለእናት",
        "new born": "ለአራስ"
      }
    }
  },

  en: {
    collectionTitle: "Explore Our Collection",
    collectionSubtitle: "Thoughtfully prepared gifts for your special moments",
    orderButton: "Order Now",
    orderSuccess: "Opening Telegram...",
    footerContact: "Contact Us",
    footerAbout: "About Us",
    footerPrivacy: "Privacy Policy",
    footerHome: "Home",
    footerRights: "All rights reserved.",
    all: "All",
    sort: "Sort",
    lowHigh: "Price: low to high",
    highLow: "Price: high to low",
    newest: "Newest first",
    oldest: "Oldest first",
    items: "items",
    loading: "Loading collection...",
    emptyTitle: "No items found in this category",
    emptyText: "Please try another category.",
    viewDetails: "View details",
    photos: "photos",
    packagePrice: "Package price",
    included: "What's included",
    noImage: "No image available",
    orderHint: "Place your order directly through Telegram",
    heroButton: "Explore Packages",
    orderPhrases: {
      surprise: "Hello, I would like to order this surprise package from your website:",
      flower: "Hello, I would like to order this flower bouquet from your website:",
      decoration: "Hello, I would like to order this decoration package from your website:",
      default: "Hello, I would like to order this package from your website:"
    },
    callToAction: "Thank you",
    tabs: {
      surprise: "Surprise Packages",
      flower: "Flowers",
      decoration: "Event Decoration"
    },
    subs: {
      flower: {
        all: "All",
        wedding: "Wedding",
        shimigilina: "Engagement",
        birthday: "Birthday",
        anniversery: "Anniversary",
        graduation: "Graduation"
      },
      decoration: {
        all: "All",
        birthday: "Birthday",
        shimigilina: "Engagement",
        nika: "Nika",
        wedding: "Wedding",
        babtaizm: "Baptism",
        graduation: "Graduation"
      },
      surprise: {
        all: "All",
        men: "For Men",
        women: "For Women",
        children: "For Children",
        father: "For Father",
        mother: "For Mother",
        "new born": "New Born"
      }
    }
  },

  om: {
    collectionTitle: "Walitti Qabama Keenya",
    collectionSubtitle: "Kennaawwan addaa yeroo keessan gammachiisan",
    orderButton: "Ajajaa",
    orderSuccess: "Telegram banamaa jira...",
    footerContact: "Nu Quunnamaa",
    footerAbout: "Waa'ee Keenya",
    footerPrivacy: "Imaammata Dhuunfaa",
    footerHome: "Mana",
    footerRights: "Mirgi hunduu eegamaadha.",
    all: "Hunda",
    sort: "Tartiibessi",
    lowHigh: "Gatii: xiqqaa irraa guddaatti",
    highLow: "Gatii: guddaa irraa xiqqaatti",
    newest: "Haaraa dursee",
    oldest: "Moofaa dursee",
    items: "wantoota",
    loading: "Walitti qabama fe'aa jira...",
    emptyTitle: "Ramaddii kana keessatti wanti hin jiru",
    emptyText: "Maaloo ramaddii biraa filadhaa.",
    viewDetails: "Bal'ina ilaali",
    photos: "suuraa",
    packagePrice: "Gatii paakajii",
    included: "Wantoota paakajii keessa jiran",
    noImage: "Suuraan hin jiru",
    orderHint: "Ajaja keessan Telegram irratti ergaa",
    heroButton: "Paakajii Ilaalaa",
    orderPhrases: {
      surprise: "Marsariitii keessan irraa paakajeetii dinqisiisaa kana ajajuu barbaada:",
      flower: "Marsariitii keessan irraa abaaboo kana ajajuu barbaada:",
      decoration: "Marsariitii keessan irraa paakajeetii miidhaginaa kana ajajuu barbaada:",
      default: "Marsariitii keessan irraa kana ajajuu barbaada:"
    },
    callToAction: "Galatoomaa",
    tabs: {
      surprise: "Paakajii Kennaa",
      flower: "Abaaboo",
      decoration: "Miidhagina"
    },
    subs: {
      flower: {
        all: "Hunda",
        wedding: "Guyyaa Gaa'elaa",
        shimigilina: "Kadhannaa",
        birthday: "Guyyaa Dhalootaa",
        anniversery: "Ayyaana Waggaa",
        graduation: "Eebbifa"
      },
      decoration: {
        all: "Hunda",
        birthday: "Guyyaa Dhalootaa",
        shimigilina: "Kadhannaa",
        nika: "Nika",
        wedding: "Guyyaa Gaa'elaa",
        babtaizm: "Cuuphaa",
        graduation: "Eebbifa"
      },
      surprise: {
        all: "Hunda",
        men: "Dhiira",
        women: "Dubara",
        children: "Ijoollee",
        father: "Abbaa",
        mother: "Haadha",
        "new born": "Mucaa Haaraa"
      }
    }
  }
};

const DEFAULT_SUBCATEGORIES: Record<string, string[]> = {
  flower: ["all", "wedding", "shimigilina", "birthday", "anniversery", "graduation"],
  decoration: ["all", "birthday", "shimigilina", "nika", "wedding", "babtaizm", "graduation"],
  surprise: ["all", "men", "women", "children", "father", "mother", "new born"]
};

function getProductImages(data: any): string[] {
  const images = Array.isArray(data.images)
    ? data.images.filter((image: unknown) => typeof image === "string" && image.trim())
    : [];

  if (images.length) return images;

  return typeof data.imageUrl === "string" && data.imageUrl.trim()
    ? [data.imageUrl]
    : [];
}

function formatPrice(price: number | string) {
  const value = Number(price);
  return Number.isFinite(value) ? value.toLocaleString() : String(price);
}

function isDecoration(type: string) {
  return type === "decoration" || type === "decor";
}

export default function UserPage() {
  const [lang, setLang] = useState<Language>("am");
  const [activeTab, setActiveTab] = useState("surprise");
  const [activeSub, setActiveSub] = useState("all");

  const [userManuallySelected, setUserManuallySelected] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [tempSubs, setTempSubs] = useState<TempSubCategory[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [eventTheme, setEventTheme] = useState("none");
  const [eventEnabled, setEventEnabled] = useState(false);
  const [eventAnimation, setEventAnimation] = useState(true);
  const [eventParticles, setEventParticles] = useState(false);

  const [subCategoryOrder, setSubCategoryOrder] = useState<Record<string, string[]>>({});
  const [sortOption, setSortOption] = useState("priceLow");

  const t = translations[lang];

  // Theme preferences
  useEffect(() => {
    const cachedDark = localStorage.getItem("kido_dark_mode");
    if (cachedDark !== null) setIsDarkMode(cachedDark === "true");

    const cachedTheme = localStorage.getItem("kido_theme_name");
    const cachedEnabled = localStorage.getItem("kido_theme_enabled");

    if (cachedTheme) setEventTheme(cachedTheme);
    if (cachedEnabled !== null) setEventEnabled(cachedEnabled === "true");
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(current => {
      const next = !current;
      localStorage.setItem("kido_dark_mode", String(next));
      return next;
    });
  };

  // Page-view analytics: one count per browser session
  useEffect(() => {
    if (sessionStorage.getItem("kido_visited_session")) return;

    setDoc(
      doc(db, "analytics", "overview"),
      { totalPageViews: increment(1) },
      { merge: true }
    ).catch(error => console.error("Page view analytics:", error));

    sessionStorage.setItem("kido_visited_session", "true");
  }, []);

  // Temporary categories
  useEffect(() => {
    return onSnapshot(
      collection(db, "temporarySubCategories"),
      snapshot => {
        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        } as TempSubCategory));

        setTempSubs(
          data
            .filter(item => item.enabled)
            .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
        );
      },
      error => console.error("Temporary categories:", error)
    );
  }, []);

  // Event theme
  useEffect(() => {
    return onSnapshot(
      doc(db, "settings", "eventTheme"),
      snapshot => {
        if (!snapshot.exists()) {
          setEventTheme("none");
          setEventEnabled(false);
          setEventAnimation(true);
          setEventParticles(false);
          return;
        }

        const data = snapshot.data();

        setEventTheme(data.event || "none");
        setEventEnabled(data.enabled === true);
        setEventAnimation(data.animation !== false);
        setEventParticles(data.particles === true);

        localStorage.setItem("kido_theme_name", data.event || "none");
        localStorage.setItem("kido_theme_enabled", data.enabled === true ? "true" : "false");
      },
      error => console.error("Event theme:", error)
    );
  }, []);

  // Admin-saved category order
  useEffect(() => {
    return onSnapshot(
      doc(db, "settings", "subCategoryOrder"),
      snapshot => {
        if (snapshot.exists()) {
          setSubCategoryOrder(snapshot.data().orders || {});
        }
      },
      error => console.error("Subcategory order:", error)
    );
  }, []);

  const getSubCategoriesForTab = (tab: string) => {
    const normal = DEFAULT_SUBCATEGORIES[tab] || ["all"];
    const temporary = tempSubs
      .filter(item => item.type === tab)
      .map(item => item.id);

    const available = [...new Set([...normal, ...temporary])];
    const saved = subCategoryOrder[tab] || [];

    return [
      ...saved.filter(id => available.includes(id)),
      ...available.filter(id => !saved.includes(id))
    ];
  };

  const getSubName = (sub: string) => {
    const temporary = tempSubs.find(item => item.id === sub);

    if (temporary) {
      return temporary.name?.[lang] || temporary.name?.en || sub;
    }

    const tabTranslations = t.subs as Record<string, Record<string, string>>;
    return tabTranslations[activeTab]?.[sub] || (sub === "all" ? t.all : sub);
  };

  const sortProductList = (items: Product[]) => {
    return [...items].sort((a, b) => {
      if (sortOption === "priceLow") return Number(a.price) - Number(b.price);
      if (sortOption === "priceHigh") return Number(b.price) - Number(a.price);

      const aTime = a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? 0;

      return sortOption === "oldest" ? aTime - bTime : bTime - aTime;
    });
  };

  const subCategories = useMemo(
    () => getSubCategoriesForTab(activeTab),
    [activeTab, tempSubs, subCategoryOrder]
  );

  // Reset selected subcategory when the main category changes
  useEffect(() => {
    setUserManuallySelected(false);
    setActiveSub("all");
  }, [activeTab]);

  // If an admin disables a temporary category currently selected by the user,
  // move back to All instead of leaving the page empty.
  useEffect(() => {
    if (activeSub !== "all" && !subCategories.includes(activeSub)) {
      setActiveSub("all");
      setUserManuallySelected(true);
    }
  }, [activeSub, subCategories]);

  // Default to the first configured category, preserving the admin's ordering.
  useEffect(() => {
    if (userManuallySelected || subCategories.length === 0) return;

    const first = subCategories[0] === "all" && subCategories.length > 1
      ? subCategories[1]
      : subCategories[0];

    setActiveSub(first);
  }, [activeTab, subCategories, userManuallySelected]);

  // Live products
  useEffect(() => {
    setIsDataLoading(true);
    setLoadError(false);

    const productsQuery = query(
      collection(db, "products"),
      where("type", "==", activeTab)
    );

    return onSnapshot(
      productsQuery,
      snapshot => {
        let data = snapshot.docs.map(item => {
          const raw = item.data();

          return {
            id: item.id,
            ...raw,
            images: getProductImages(raw)
          } as Product;
        });

        // Unique Firestore document IDs and visible products only.
        data = Array.from(new Map(data.map(item => [item.id, item])).values());
        data = data.filter(item => item.visible !== false);

        const normalSubs = DEFAULT_SUBCATEGORIES[activeTab] || ["all"];
        const enabledTempSubs = tempSubs
          .filter(item => item.type === activeTab)
          .map(item => item.id);

        const allowedSubs = [...normalSubs, ...enabledTempSubs];

        if (activeSub !== "all") {
          data = data.filter(item => item.subCategory === activeSub);
        } else {
          data = data.filter(item => allowedSubs.includes(item.subCategory));
        }

        setProducts(sortProductList(data));
        setIsDataLoading(false);
        setLoadError(false);
      },
      error => {
        console.error("Products:", error);
        setProducts([]);
        setIsDataLoading(false);
        setLoadError(true);
      }
    );
  }, [activeTab, activeSub, sortOption, tempSubs]);

  const getProductTitle = (product: Product) => {
    if (product.title?.trim()) return product.title.trim();

    const category = tempSubs.find(item => item.id === product.subCategory);
    const categoryName = category?.name?.[lang] || category?.name?.en || product.subCategory;

    const prefix = product.type === "flower"
      ? "FLW"
      : isDecoration(product.type)
        ? "DEC"
        : "PKG";

    return `${prefix} · ${categoryName}`;
  };

  const handleOrder = (product: Product) => {
    const phrase = (t.orderPhrases as Record<string, string>)[product.type] || t.orderPhrases.default;

    const description =
      product.description?.[lang] ||
      product.description?.am ||
      product.description?.en ||
      "";

    const imageUrl = product.images?.[0] || "";

    const priceText = isDecoration(product.type)
      ? ""
      : `💰 Price: ${formatPrice(product.price)} ETB`;

    const message = [
      `ሰላም @${siteConfig.telegramUsername}፣`,
      "",
      phrase,
      "",
      `📦 *${getProductTitle(product)}*`,
      priceText,
      "",
      "📝 *Description:*",
      description,
      "",
      imageUrl ? `🖼️ *Product image:*\n${imageUrl}` : "",
      "",
      t.callToAction
    ].filter((line, index, lines) => !(line === "" && lines[index - 1] === "")).join("\n");

    // Open Telegram immediately from the user's click.
    const telegramUrl = `https://t.me/${siteConfig.telegramUsername}?text=${encodeURIComponent(message)}`;
    window.open(telegramUrl, "_blank", "noopener,noreferrer");

    setLoadingId(product.id);

    setDoc(
      doc(db, "analytics", "overview"),
      {
        totalOrdersClicked: increment(1),
        [`packageClicks.${product.id}`]: increment(1)
      },
      { merge: true }
    ).catch(error => console.error("Order analytics:", error));

    window.setTimeout(() => setLoadingId(null), 1800);
  };

  // Lock page scrolling while product details are open.
  useEffect(() => {
    if (!selectedProduct) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedProduct(null);
    };

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedProduct]);

  const selectTab = (tab: string) => {
    setActiveTab(tab);
    setUserManuallySelected(false);
    setSortOption("priceLow");
  };

  const selectSubcategory = (sub: string) => {
    setActiveSub(sub);
    setUserManuallySelected(true);
  };

  return (
    <div
      suppressHydrationWarning
      className={`kido-store min-h-screen ${isDarkMode ? "dark" : ""} ${
        eventEnabled && eventTheme !== "none" ? `theme-${eventTheme}` : ""
      } theme-page flex flex-col`}
    >
      {eventEnabled && eventParticles && (
        <div className="event-particles" aria-hidden="true">
          {Array.from({ length: 15 }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
      )}

      {/* HEADER */}
      <header className="kido-header sticky top-0 z-40">
        <div className="kido-header-inner">
          <a href="#top" className="kido-brand" aria-label={siteConfig.name[lang]}>
            <img
              src={siteConfig.logoUrl}
              alt={siteConfig.name[lang]}
              className="kido-logo"
            />

            <span className="kido-brand-copy">
              <strong>{siteConfig.name[lang]}</strong>
              <small>{siteConfig.tagline[lang]}</small>
            </span>
          </a>

          <div className="kido-header-actions">
            <button
              type="button"
              className="kido-icon-button"
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={isDarkMode ? "Light mode" : "Dark mode"}
            >
              {isDarkMode ? "☀" : "☾"}
            </button>

            <div className="kido-language-switch" aria-label="Choose language">
              {(["am", "en", "om"] as const).map(code => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={lang === code ? "active" : ""}
                >
                  {code === "am" ? "አማ" : code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main id="top" className="kido-main">
         {/* COMPACT HERO */}
        <section
          className="kido-hero"
          style={{
            backgroundImage: `
              linear-gradient(
                ${siteConfig.hero.overlay},
                ${siteConfig.hero.overlay}
              ),
              url("${siteConfig.hero.backgroundImage}")
            `,
            backgroundPosition: siteConfig.hero.backgroundPosition,
          }}
        >
          <div className="kido-hero-copy">
            <span className="kido-hero-kicker">
              <span className="kido-kicker-dot" />
              {siteConfig.hero.kicker[lang]}
            </span>

            <h1>{siteConfig.tagline[lang]}</h1>

            <p>{siteConfig.hero.description[lang]}</p>

            <a
              href={siteConfig.hero.buttonLink}
              className="kido-hero-button"
            >
              {siteConfig.hero.button[lang]}
              <span aria-hidden="true">↘</span>
            </a>
          </div>

          <div className="kido-hero-art" aria-hidden="true">
            <div className="kido-hero-orbit kido-hero-orbit-one" />
            <div className="kido-hero-orbit kido-hero-orbit-two" />
            <div className="kido-hero-symbol">✿</div>
            <span className="kido-hero-spark spark-one">✦</span>
            <span className="kido-hero-spark spark-two">✧</span>
            <span className="kido-hero-spark spark-three">✦</span>
          </div>
        </section>

        {/* COLLECTION INTRO */}
        <section id="collections" className="kido-collection-heading">
          <span className="kido-section-eyebrow">
            {lang === "am" ? "ልዩ ጊዜዎችን በውበት" : lang === "om" ? "Yeroo Addaa" : "MADE FOR YOUR MOMENTS"}
          </span>

          <h2>{t.collectionTitle}</h2>
          <p>{t.collectionSubtitle}</p>
        </section>

        {/* MAIN CATEGORY TABS */}
        <section className="kido-category-tabs" aria-label="Product categories">
          {(["surprise", "flower", "decoration"] as const).map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => selectTab(tab)}
              aria-pressed={activeTab === tab}
              className={activeTab === tab ? "active" : ""}
            >
              <span className="kido-tab-icon" aria-hidden="true">
                {tab === "surprise" ? "🎁" : tab === "flower" ? "🌷" : "✨"}
              </span>
              {t.tabs[tab]}
            </button>
          ))}
        </section>

        {/* SUBCATEGORY FILTERS */}
        <section className="kido-subcategory-area" aria-label="Filter by subcategory">
          <div className="kido-subcategory-list">
            {subCategories.map(sub => (
              <button
                key={sub}
                type="button"
                onClick={() => selectSubcategory(sub)}
                aria-pressed={activeSub === sub}
                className={activeSub === sub ? "active" : ""}
              >
                {sub === "all" ? t.all : getSubName(sub)}
              </button>
            ))}
          </div>
        </section>

        {/* SORT BAR */}
        <div className="kido-results-toolbar">
          <p>
            {isDataLoading
              ? t.loading
              : `${products.length} ${t.items}`}
          </p>

          <label className="kido-sort">
            <span aria-hidden="true">☷</span>
            <span>{t.sort}</span>
            <select
              value={sortOption}
              onChange={event => setSortOption(event.target.value)}
              aria-label={t.sort}
            >
              <option value="priceLow">{t.lowHigh}</option>
              <option value="priceHigh">{t.highLow}</option>
              <option value="newest">{t.newest}</option>
              <option value="oldest">{t.oldest}</option>
            </select>
          </label>
        </div>

        {/* PRODUCTS */}
        {isDataLoading ? (
          <div className="kido-product-grid">
            {Array.from({ length: 8 }).map((_, index) => (
              <div className="kido-product-skeleton" key={index}>
                <div className="kido-skeleton-image" />
                <div className="kido-skeleton-line short" />
                <div className="kido-skeleton-line" />
                <div className="kido-skeleton-button" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="kido-empty-state">
            <span>⚠</span>
            <h3>
              {lang === "am" ? "ዕቃዎችን መጫን አልተቻለም" : lang === "om" ? "Wantoota fe'uun hin danda'amne" : "Unable to load products"}
            </h3>
            <p>
              {lang === "am" ? "እባክዎ የኢንተርኔት ግንኙነትዎን ያረጋግጡ።" : lang === "om" ? "Maaloo interneetii keessan ilaalaa." : "Please check your internet connection and try again."}
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="kido-empty-state">
            <span>✧</span>
            <h3>{t.emptyTitle}</h3>
            <p>{t.emptyText}</p>
            {activeSub !== "all" && (
              <button type="button" onClick={() => selectSubcategory("all")}>
                {t.all}
              </button>
            )}
          </div>
        ) : (
          <div className="kido-product-grid">
            {products.map(product => {
              const image = product.images?.[0] || "";
              const description =
                product.description?.[lang] ||
                product.description?.am ||
                product.description?.en ||
                "";

              return (
                <article
                  key={product.id}
                  className={`kido-product-card ${eventAnimation ? "theme-animate" : ""}`}
                >
                  <button
                    type="button"
                    className="kido-product-image-wrap"
                    onClick={() => setSelectedProduct(product)}
                    aria-label={`${t.viewDetails}: ${getProductTitle(product)}`}
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={getProductTitle(product)}
                        loading="lazy"
                        className="kido-product-image"
                      />
                    ) : (
                      <span className="kido-image-placeholder">✿</span>
                    )}

                    <span className="kido-product-tag">
                      {product.type === "flower"
                        ? "FLOWERS"
                        : isDecoration(product.type)
                          ? "DECOR"
                          : "GIFT"}
                    </span>

                    {product.images.length > 1 && (
                      <span className="kido-photo-count">
                        ▧ {product.images.length} {t.photos}
                      </span>
                    )}

                    <span className="kido-image-view">
                      {t.viewDetails} ↗
                    </span>
                  </button>

                  <div className="kido-product-info">
                    <div className="kido-product-topline">
                      <span className="kido-product-category">
                        {getSubName(product.subCategory)}
                      </span>

                      {!isDecoration(product.type) && (
                        <strong className="kido-product-price">
                          {formatPrice(product.price)}
                          <small> ETB</small>
                        </strong>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="kido-product-description"
                      title={t.viewDetails}
                    >
                      {description || t.viewDetails}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOrder(product)}
                      disabled={loadingId === product.id}
                      className="kido-order-button"
                    >
                      {loadingId === product.id ? t.orderSuccess : t.orderButton}
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="kido-footer">
        <div className="kido-footer-inner">
          <div className="kido-footer-brand">
            <img src={siteConfig.logoUrl} alt={siteConfig.name[lang]} />
            <h2>{siteConfig.name[lang]}</h2>
            <p>{siteConfig.about[lang]}</p>

            <div className="kido-social-links">
              <a href={siteConfig.tiktokUrl} target="_blank" rel="noopener noreferrer" aria-label="TikTok">♪</a>
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">◎</a>
              <a href={siteConfig.telegramChannel} target="_blank" rel="noopener noreferrer" aria-label="Telegram">➤</a>
            </div>
          </div>

          <div className="kido-footer-contact">
            <h3>{t.footerContact}</h3>

            <a href={`tel:${siteConfig.phoneRaw}`}>
              <span>☎</span>
              {siteConfig.phoneDisplay}
            </a>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${siteConfig.mapSearchQuery}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>⌖</span>
              {siteConfig.locationName[lang]}
            </a>
          </div>

          {/* NEW: IMPORTANT WEBSITE LINKS */}
          <nav className="kido-footer-navigation" aria-label="Website information">
            <h3>
              {lang === "am" ? "ጠቃሚ ሊንኮች" : lang === "om" ? "Geessitoota Barbaachisoo" : "Useful Links"}
            </h3>

            <Link href="/about">{t.footerAbout}</Link>
            <Link href="/contact">{t.footerContact}</Link>
            <Link href="/privacy-policy">{t.footerPrivacy}</Link>
          </nav>

          <div className="kido-footer-bottom">
            <p>
              Developed by{" "}
              <a href="https://t.me/temesgenwalelign" target="_blank" rel="noopener noreferrer">
                Temesgen Walelgn
              </a>
              {" · "}
              <a href="tel:+251993370491">+251 993 370 491</a>
            </p>

            <p>
              © {new Date().getFullYear()} {siteConfig.name[lang]}. {t.footerRights}
            </p>
          </div>
        </div>
      </footer>

      {/* PRODUCT GALLERY MODAL */}
      {selectedProduct && (
        <div
          className="kido-modal-backdrop"
          role="presentation"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="kido-product-modal"
            role="dialog"
            aria-modal="true"
            aria-label={getProductTitle(selectedProduct)}
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="kido-modal-close"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close"
            >
              ×
            </button>

            <GalleryView
              product={selectedProduct}
              lang={lang}
              title={getProductTitle(selectedProduct)}
              categoryName={getSubName(selectedProduct.subCategory)}
              translations={t}
              onOrder={() => handleOrder(selectedProduct)}
              isOrdering={loadingId === selectedProduct.id}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function GalleryView({
  product,
  lang,
  title,
  categoryName,
  translations: t,
  onOrder,
  isOrdering
}: {
  product: Product;
  lang: Language;
  title: string;
  categoryName: string;
  translations: any;
  onOrder: () => void;
  isOrdering: boolean;
}) {
  const images = product.images || [];
  const [main, setMain] = useState(images[0] || "");

  useEffect(() => {
    setMain(images[0] || "");
  }, [product.id, images]);

  const description =
    product.description?.[lang] ||
    product.description?.am ||
    product.description?.en ||
    "";

  return (
    <div className="kido-gallery-layout">
      <div className="kido-gallery-visual">
        <div className="kido-gallery-main-image">
          {main ? (
            <img src={main} alt={title} />
          ) : (
            <div className="kido-gallery-no-image">
              <span>✿</span>
              <p>{t.noImage}</p>
            </div>
          )}

          {images.length > 1 && (
            <span className="kido-gallery-counter">
              {Math.max(0, images.indexOf(main)) + 1} / {images.length}
            </span>
          )}
        </div>

        {images.length > 1 && (
          <div className="kido-gallery-thumbnails">
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setMain(image)}
                aria-label={`Show image ${index + 1}`}
                aria-pressed={main === image}
                className={main === image ? "active" : ""}
              >
                <img src={image} alt={`${title} ${index + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="kido-gallery-details">
        <div>
          <span className="kido-gallery-eyebrow">{categoryName}</span>
          <h2>{title}</h2>
        </div>

        {!isDecoration(product.type) && (
          <div className="kido-gallery-price">
            <span>{t.packagePrice}</span>
            <strong>{formatPrice(product.price)} <small>ETB</small></strong>
          </div>
        )}

        <div className="kido-gallery-description">
          <h3>{t.included}</h3>
          <p>{description || t.viewDetails}</p>
        </div>

        <div className="kido-gallery-order">
          <button
            type="button"
            onClick={onOrder}
            disabled={isOrdering}
            className="kido-order-button"
          >
            {isOrdering ? t.orderSuccess : t.orderButton}
            <span aria-hidden="true">↗</span>
          </button>

          <p>{t.orderHint}</p>
        </div>
      </div>
    </div>
  );
}
