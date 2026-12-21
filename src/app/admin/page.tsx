"use client";


import "./admin.css";
import "./event-theme.css";
import { useState, useEffect } from "react";
import { siteConfig } from "@/config/site";
import { db, auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  where,
  onSnapshot,
  setDoc
} from "firebase/firestore";
import { CldUploadWidget } from "next-cloudinary";
import { Pencil, Trash2, Eye, EyeOff, Settings, Users, ShoppingCart, TrendingUp, Sparkles, Plus, LogOut, Package, Copy, ArrowUpRight, ImagePlus } from "lucide-react";


// Must match the storage prefix used by UserPage and config/site.ts.
const STORAGE_PREFIX =
  (siteConfig as typeof siteConfig & { storagePrefix?: string }).storagePrefix ||
  "kido";

interface Product {
  id: string;
  price: number | string;
  description: { am: string; en: string; om: string };
  images: string[];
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
  order: number;
  name: { am: string; en: string; om: string };
  createdAt?: any;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Keep the admin theme aligned with the storefront preference.
  useEffect(() => {
    const darkModeKey = `${STORAGE_PREFIX}_dark_mode`;
    const syncTheme = () => {
      setIsDarkMode(localStorage.getItem(darkModeKey) === "true");
    };

    syncTheme();
    window.addEventListener("storage", syncTheme);
    window.addEventListener("kido-theme-change", syncTheme);

    return () => {
      window.removeEventListener("storage", syncTheme);
      window.removeEventListener("kido-theme-change", syncTheme);
    };
  }, []);

  const [activeTab, setActiveTab] = useState("surprise");
  const [activeSub, setActiveSub] = useState("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // ===== PRIVATE ANALYTICS STATE =====
  const [analytics, setAnalytics] = useState({ totalPageViews: 0, totalOrdersClicked: 0 });

  // Temporary Subcategory Configuration State
  const [tempSubCategories, setTempSubCategories] = useState<TempSubCategory[]>([]);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [editingTempId, setEditingTempId] = useState<string | null>(null);

  // ===== EVENT THEME STATE (Hydration-Safe) =====
  const [eventTheme, setEventTheme] = useState("none");
  const [eventEnabled, setEventEnabled] = useState(false);
  const [eventAnimation, setEventAnimation] = useState(true);
  const [eventParticles, setEventParticles] = useState(false);
  const [savingEventTheme, setSavingEventTheme] = useState(false);
  const [showEventPanel, setShowEventPanel] = useState(false);

  // ===== AUTHENTICATION CHECK =====
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
      } else {
        router.push("/admin/login");
      }
    });
    return () => unsubscribe();
  }, [router]);

  // ===== REAL-TIME PRIVATE ANALYTICS LISTENER =====
  useEffect(() => {
    if (!isAuthenticated) return;
    const unsubscribe = onSnapshot(
      doc(db, "analytics", "overview"),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setAnalytics({
            totalPageViews: data.totalPageViews || 0,
            totalOrdersClicked: data.totalOrdersClicked || 0
          });
        }
      },
      (err) => console.error("Error fetching analytics:", err)
    );

    return () => unsubscribe();
  }, [isAuthenticated]);

  // Sync cache immediately on client mount
  useEffect(() => {
    const cachedTheme = localStorage.getItem(`${STORAGE_PREFIX}_theme_name`);
    const cachedEnabled = localStorage.getItem(`${STORAGE_PREFIX}_theme_enabled`);
    if (cachedTheme) setEventTheme(cachedTheme);
    if (cachedEnabled !== null) setEventEnabled(cachedEnabled === "true");
  }, []);

  // ===== PACKAGE / SUBCATEGORY MANAGEMENT =====
  const [subCategoryOrder, setSubCategoryOrder] = useState<Record<string, string[]>>({});
  const [draggedSub, setDraggedSub] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState("newest");
  const [copyingProduct, setCopyingProduct] = useState<Product | null>(null);
  const [copyTargetSub, setCopyTargetSub] = useState("");

  const [tempForm, setTempForm] = useState({
    type: "surprise",
    enabled: true,
    name: { am: "", en: "", om: "" }
  });

  const getInitialFormState = (): Omit<Product, 'id'> => ({
    price: "",
    description: { am: "", en: "", om: "" },
    images: [],
    type: activeTab,
    subCategory: activeSub !== "all" ? activeSub : "",
    flowerCount: ""
  });

  const [product, setProduct] = useState<Omit<Product, 'id'>>(getInitialFormState());

  // Listen to temporary subcategories in real time
  useEffect(() => {
    if (!isAuthenticated) return;
    const q = query(collection(db, "temporarySubCategories"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data()
      } as TempSubCategory));

      data.sort((a, b) => {
        if ((a.order ?? 0) !== (b.order ?? 0)) {
          return (a.order ?? 0) - (b.order ?? 0);
        }

        const aTime = a.createdAt?.toMillis?.() ?? 0;
        const bTime = b.createdAt?.toMillis?.() ?? 0;
        return aTime - bTime;
      });

      setTempSubCategories(data);
    }, (error) => {
      console.error("Error loading temporary subcategories:", error);
    });

    return () => unsubscribe();
  }, [isAuthenticated]);

  // ===== LISTEN TO EVENT THEME (SYNC CACHE) =====
  useEffect(() => {
    if (!isAuthenticated) return;
    const unsubscribe = onSnapshot(
      doc(db, "settings", "eventTheme"),
      (snapshot) => {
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

        if (typeof window !== "undefined") {
          localStorage.setItem(`${STORAGE_PREFIX}_theme_name`, data.event || "none");
          localStorage.setItem(`${STORAGE_PREFIX}_theme_enabled`, data.enabled === true ? "true" : "false");
        }
      },
      (error) => {
        console.error("Error loading event theme:", error);
      }
    );

    return () => unsubscribe();
  }, [isAuthenticated]);

  // ===== LOAD SUBCATEGORY ORDER =====
  useEffect(() => {
    if (!isAuthenticated) return;
    return onSnapshot(
      doc(db, "settings", "subCategoryOrder"),
      (snapshot) => {
        if (snapshot.exists()) {
          setSubCategoryOrder(snapshot.data().orders || {});
        }
      },
      (error) => console.error("Error loading subcategory order:", error)
    );
  }, [isAuthenticated]);

  const getDefaultSubCategories = (tab: string) => {
    if (tab === "flower") {
      return ["all", "wedding", "shimigilina", "birthday", "anniversery", "graduation"];
    }

    if (tab === "decoration") {
      return ["all", "birthday", "shimigilina", "nika", "wedding", "babtaizm", "graduation"];
    }

    return ["all", "men", "women", "children", "father", "mother", "new born"];
  };

  const getSubCategoriesForTab = (tab: string) => {
    const normal = getDefaultSubCategories(tab);
    const temporary = tempSubCategories
      .filter((item) => item.type === tab && item.enabled)
      .map((item) => item.id);

    const available = [...normal, ...temporary];
    const saved = subCategoryOrder[tab] || [];

    const ordered = [
      ...saved.filter((id) => available.includes(id)),
      ...available.filter((id) => !saved.includes(id))
    ];

    return ordered;
  };

  const saveSubCategoryOrder = async (tab: string, order: string[]) => {
    try {
      const nextOrders = { ...subCategoryOrder, [tab]: order };
      setSubCategoryOrder(nextOrders);
      await setDoc(
        doc(db, "settings", "subCategoryOrder"),
        { orders: nextOrders },
        { merge: true }
      );
    } catch (error) {
      console.error("Error saving subcategory order:", error);
      alert("Failed to save subcategory order.");
    }
  };

  const handleSubDrop = async (targetSub: string) => {
    if (!draggedSub || draggedSub === targetSub) {
      setDraggedSub(null);
      return;
    }

    const current = getSubCategoriesForTab(activeTab);
    const from = current.indexOf(draggedSub);
    const to = current.indexOf(targetSub);

    if (from < 0 || to < 0) {
      setDraggedSub(null);
      return;
    }

    const next = [...current];
    next.splice(from, 1);
    next.splice(to, 0, draggedSub);

    setDraggedSub(null);
    await saveSubCategoryOrder(activeTab, next);
  };

  const sortProductList = (items: Product[]) => {
    return [...items].sort((a, b) => {
      if (sortOption === "priceLow") {
        return Number(a.price) - Number(b.price);
      }

      if (sortOption === "priceHigh") {
        return Number(b.price) - Number(a.price);
      }

      const aTime = a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? 0;

      return sortOption === "oldest" ? aTime - bTime : bTime - aTime;
    });
  };

  // ===== DUPLICATE PACKAGE =====
  const duplicateProduct = async () => {
    if (!copyingProduct || !copyTargetSub) return;

    if (copyTargetSub === copyingProduct.subCategory) {
      alert("The package is already in this subcategory.");
      return;
    }

    try {
      let targetTabType = copyingProduct.type;
      const targetTempSub = tempSubCategories.find((item) => item.id === copyTargetSub);
      if (targetTempSub) {
        targetTabType = targetTempSub.type;
      } else {
        const flowerDefaults = getDefaultSubCategories("flower");
        const decoDefaults = getDefaultSubCategories("decoration");
        if (flowerDefaults.includes(copyTargetSub)) targetTabType = "flower";
        else if (decoDefaults.includes(copyTargetSub)) targetTabType = "decoration";
        else targetTabType = "surprise";
      }

      const snapshot = await getDocs(
        query(
          collection(db, "products"),
          where("type", "==", targetTabType)
        )
      );

      const duplicateExists = snapshot.docs.some((item) => {
        const data = item.data();
        return (
          data.subCategory === copyTargetSub &&
          Number(data.price) === Number(copyingProduct.price) &&
          JSON.stringify(data.description || {}) ===
            JSON.stringify(copyingProduct.description || {}) &&
          JSON.stringify(data.images || []) ===
            JSON.stringify(copyingProduct.images || [])
        );
      });

      if (duplicateExists) {
        alert("A similar package already exists in the destination subcategory.");
        return;
      }

      const { id, ...productWithoutId } = copyingProduct;

      await addDoc(collection(db, "products"), {
        ...productWithoutId,
        type: targetTabType,
        subCategory: copyTargetSub,
        createdAt: serverTimestamp()
      });

      setCopyingProduct(null);
      setCopyTargetSub("");

      setActiveTab(targetTabType);
      setActiveSub(copyTargetSub);
      fetchProducts();
    } catch (error) {
      console.error("Error duplicating package:", error);
      alert("Failed to duplicate package.");
    }
  };

  // ===== SAVE EVENT THEME =====
  const saveEventTheme = async () => {
    setSavingEventTheme(true);

    try {
      await setDoc(doc(db, "settings", "eventTheme"), {
        event: eventTheme,
        enabled: eventEnabled,
        animation: eventAnimation,
        particles: eventParticles
      });

      if (typeof window !== "undefined") {
        localStorage.setItem(`${STORAGE_PREFIX}_theme_name`, eventTheme);
        localStorage.setItem(`${STORAGE_PREFIX}_theme_enabled`, eventEnabled ? "true" : "false");
      }

    } catch (error) {
      console.error("Error saving event theme:", error);
      alert("Failed to save event theme.");
    } finally {
      setSavingEventTheme(false);
    }
  };
  
  const resetTempForm = () => {
    setEditingTempId(null);
    setTempForm({
      type: activeTab,
      enabled: true,
      name: { am: "", en: "", om: "" }
    });
  };

  const openTempConfigForEdit = (temp: TempSubCategory) => {
    setEditingTempId(temp.id);
    setTempForm({
      type: temp.type,
      enabled: temp.enabled,
      name: {
        am: temp.name?.am || "",
        en: temp.name?.en || "",
        om: temp.name?.om || ""
      }
    });
  };

  const saveTempSubCategory = async () => {
    if (
      !tempForm.name.am.trim() &&
      !tempForm.name.en.trim() &&
      !tempForm.name.om.trim()
    ) {
      alert("Please enter at least one name.");
      return;
    }

    try {
      if (editingTempId) {
        await updateDoc(doc(db, "temporarySubCategories", editingTempId), {
          type: tempForm.type,
          enabled: tempForm.enabled,
          name: tempForm.name
        });
      } else {
        const sameType = tempSubCategories.filter(
          (item) => item.type === tempForm.type
        );

        const nextOrder =
          sameType.length > 0
            ? Math.max(...sameType.map((item) => item.order ?? 0)) + 1
            : 1;

        await addDoc(collection(db, "temporarySubCategories"), {
          type: tempForm.type,
          enabled: tempForm.enabled,
          order: nextOrder,
          name: tempForm.name,
          createdAt: serverTimestamp()
        });
      }

      resetTempForm();
    } catch (error) {
      console.error("Error saving temporary subcategory:", error);
      alert("Failed to save temporary subcategory.");
    }
  };

  const toggleTempSubCategory = async (temp: TempSubCategory) => {
    try {
      await updateDoc(doc(db, "temporarySubCategories", temp.id), {
        enabled: !temp.enabled
      });
    } catch (error) {
      console.error("Error toggling temporary subcategory:", error);
      alert("Failed to change visibility.");
    }
  };

  const deleteTempSubCategory = async (id: string) => {
    if (
      !confirm(
        "Delete this temporary subcategory? Products assigned to it will remain in Firebase but will no longer appear under a menu category."
      )
    ) {
      return;
    }

    try {
      await deleteDoc(doc(db, "temporarySubCategories", id));
    } catch (error) {
      console.error("Error deleting temporary subcategory:", error);
      alert("Failed to delete temporary subcategory.");
    }
  };

  const getTempSubCategoriesForTab = (tab: string) => {
    return tempSubCategories
      .filter((item) => item.type === tab)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  };

  const getSubCategories = () => getSubCategoriesForTab(activeTab);

  useEffect(() => {
    setActiveSub("all");
  }, [activeTab]);

  useEffect(() => {
    if (activeSub === "all") return;

    const isTemporary = tempSubCategories.some(
      (item) => item.id === activeSub
    );

    if (
      isTemporary &&
      !tempSubCategories.find((item) => item.id === activeSub)?.enabled
    ) {
      setActiveSub("all");
    }
  }, [tempSubCategories, activeSub]);

  useEffect(() => {
    if (!isAuthenticated) return;
    setProduct((prev) => ({ ...prev, type: activeTab }));
    fetchProducts();
  }, [activeTab, activeSub, isAuthenticated]);

  useEffect(() => {
    setProducts((prev) => sortProductList(prev));
  }, [sortOption]);

  const fetchProducts = async () => {
    const q = query(
      collection(db, "products"),
      where("type", "==", activeTab)
    );

    const snapshot = await getDocs(q);

    let data = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
      images:
        docSnap.data().images ||
        (docSnap.data().imageUrl ? [docSnap.data().imageUrl] : [])
    } as Product));

    data = Array.from(
      new Map(data.map((item) => [item.id, item])).values()
    );

    if (activeSub !== "all") {
      data = data.filter((p) => p.subCategory === activeSub);
    }

    setProducts(sortProductList(data));
  };

  const removeImage = (index: number) => {
    setProduct((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteDoc(doc(db, "products", id));
        fetchProducts();
      } catch (error) {
        console.error("Error deleting product:", error);
        alert("Failed to delete product. Please check your connection.");
      }
    }
  };

  const toggleVisibility = async (
    id: string,
    currentVisible?: boolean
  ) => {
    await updateDoc(doc(db, "products", id), {
      visible: !currentVisible
    });

    fetchProducts();
  };

  const handleEdit = (p: Product) => {
    const { id, ...productData } = p;
    setProduct({ ...productData });
    setEditingId(p.id);
    setIsAdding(true);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--brand-bg)]">
        <div className="animate-pulse text-[var(--brand-green)] font-bold text-lg">Verifying Access...</div>
      </div>
    );
  }

  // Conversion rate calculation
  const conversionRate = analytics.totalPageViews > 0 
    ? ((analytics.totalOrdersClicked / analytics.totalPageViews) * 100).toFixed(1)
    : "0.0";

  return (
    <div
      suppressHydrationWarning
      className={`kido-store kido-admin admin-page min-h-screen ${isDarkMode ? "dark" : ""} ${
        eventEnabled && eventTheme !== "none"
          ? `theme-${eventTheme}`
          : ""
      } theme-page flex flex-col justify-between`}
    >
      {eventEnabled && eventParticles && (
        <div className="event-particles">
          {[...Array(15)].map((_, i) => (
            <span key={i}></span>
          ))}
        </div>
      )}

      {/* ===== REFERENCE-INSPIRED ADMIN HEADER ===== */}
      <header className="store-header admin-header sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]/90 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 md:min-h-[78px]">
          <a href="/" className="flex min-w-0 items-center gap-3" aria-label={`${siteConfig.name.en} storefront`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] text-[var(--brand-gold)] sm:h-12 sm:w-12">
              <Sparkles size={21} />
            </span>
            <span className="flex min-w-0 flex-col justify-center">
              <span className="truncate text-base font-black tracking-tight text-[var(--text-primary)] sm:text-xl">
                {siteConfig.name.en.split(" ")[0]} <span className="text-[var(--brand-gold)]">Admin</span>
              </span>
              <span className="mt-0.5 hidden truncate text-[10px] font-medium text-[var(--text-muted)] sm:block sm:text-xs">
                Store management dashboard
              </span>
            </span>
          </a>

          <div className="admin-header-actions flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowSettingsMenu(true)}
              className="admin-header-action admin-settings-trigger"
              title="Dashboard settings"
              aria-label="Open dashboard settings"
            >
              <Settings size={16} />
              <span>Settings</span>
            </button>

            {!isAdding ? (
              <button type="button" onClick={() => { setProduct(getInitialFormState()); setIsAdding(true); }} className="admin-primary-button">
                <Plus size={16} /><span className="hidden sm:inline">Add Package</span><span className="sm:hidden">Add</span>
              </button>
            ) : (
              <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); setProduct(getInitialFormState()); }} className="admin-header-action">
                Back
              </button>
            )}

            <button type="button" onClick={() => signOut(auth)} className="admin-logout-button" title="Exit admin">
              <LogOut size={15} /><span className="hidden sm:inline">Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* ===== ADMIN NAVIGATION ===== */}
      <nav className="admin-navigation relative z-30" aria-label="Admin navigation">
        <div className="admin-navigation-inner mx-auto flex w-full max-w-7xl items-center justify-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-10">
          <a href="#admin-overview" className="admin-navigation-link"><Users size={14} /><span>Overview</span></a>
          <a href="#admin-inventory" className="admin-navigation-link"><Package size={14} /><span>Inventory</span></a>
        </div>
      </nav>

      {/* ===== UNIFIED SETTINGS MENU ===== */}
      {showSettingsMenu && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowSettingsMenu(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-settings-title"
            className="admin-settings-panel w-full max-w-xl rounded-3xl border p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--admin-primary-soft)] text-[var(--admin-primary)]">
                  <Settings size={19} />
                </div>
                <h2 id="admin-settings-title" className="text-xl font-black text-[var(--text-primary)] sm:text-2xl">Dashboard Settings</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Manage appearance, seasonal themes, effects, and store categories.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsMenu(false)}
                className="admin-settings-close"
                aria-label="Close settings"
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              <div className="admin-settings-row">
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[var(--text-primary)]">Appearance</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">Switch between light and dark dashboard mode.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextMode = !isDarkMode;
                    setIsDarkMode(nextMode);
                    localStorage.setItem(`${STORAGE_PREFIX}_dark_mode`, String(nextMode));
                    window.dispatchEvent(new Event("kido-theme-change"));
                  }}
                  className="admin-settings-action"
                >
                  {isDarkMode ? "☀ Light mode" : "☾ Dark mode"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowSettingsMenu(false);
                  setShowEventPanel(true);
                }}
                className="admin-settings-row admin-settings-row-button"
              >
                <span className="admin-settings-icon"><Sparkles size={18} /></span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block text-sm font-extrabold text-[var(--text-primary)]">Event Theme & Effects</span>
                  <span className="mt-1 block text-xs text-[var(--text-muted)]">Seasonal theme, animations, and background particles.</span>
                </span>
                <span className="admin-settings-chevron">›</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  resetTempForm();
                  setShowSettingsMenu(false);
                  setShowConfigModal(true);
                }}
                className="admin-settings-row admin-settings-row-button"
              >
                <span className="admin-settings-icon"><Package size={18} /></span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block text-sm font-extrabold text-[var(--text-primary)]">Temporary Categories</span>
                  <span className="mt-1 block text-xs text-[var(--text-muted)]">Create, edit, enable, or remove temporary package categories.</span>
                </span>
                <span className="admin-settings-chevron">›</span>
              </button>
            </div>

            <p className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-[10px] text-[var(--text-muted)]">
              Settings are applied to the existing storefront configuration.
            </p>
          </section>
        </div>
      )}

      {/* ===== EVENT THEME PANEL ===== */}
      {showEventPanel && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--brand-light)] w-full max-w-lg rounded-3xl p-6 md:p-8 shadow-2xl">

            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-black text-[var(--text-dark)]">
                  🎨 Event Theme
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Control the seasonal design on both pages.
                </p>
              </div>

              <button
                onClick={() => setShowEventPanel(false)}
                className="text-gray-400 hover:text-black font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">

              <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 cursor-pointer">
                <div>
                  <p className="text-sm font-bold text-gray-700">
                    Event Theme
                  </p>
                  <p className="text-[10px] text-gray-400">
                    Turn seasonal design on or off
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={eventEnabled}
                  onChange={(e) =>
                    setEventEnabled(e.target.checked)
                  }
                  className="w-5 h-5 accent-[var(--brand-green)]"
                />
              </label>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">
                  Choose Event
                </label>

                <select
                  value={eventTheme}
                  onChange={(e) => setEventTheme(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl text-sm bg-white text-gray-800 outline-none"
                >
                  <option value="none">
                    Normal KIDO Theme
                  </option>
                  <option value="newyear">
                    🇪🇹 Ethiopian New Year
                  </option>
                  <option value="valentine">
                    ❤️ Valentine's Day
                  </option>
                  <option value="christmas">
                    🎄 Christmas
                  </option>
                  <option value="muslim">
                    ☪️ Muslim Holy Day
                  </option>
                  <option value="fathers">
                    👔 Father's Day
                  </option>
                  <option value="mothers">
                    🌷 Mother's Day
                  </option>
                </select>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 cursor-pointer">
                <span className="text-sm font-bold text-gray-700">
                  ✨ Animations
                </span>

                <input
                  type="checkbox"
                  checked={eventAnimation}
                  onChange={(e) =>
                    setEventAnimation(e.target.checked)
                  }
                  className="w-5 h-5 accent-[var(--brand-green)]"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 cursor-pointer">
                <span className="text-sm font-bold text-gray-700">
                  ✨ Background Effects
                </span>

                <input
                  type="checkbox"
                  checked={eventParticles}
                  onChange={(e) =>
                    setEventParticles(e.target.checked)
                  }
                  className="w-5 h-5 accent-[var(--brand-green)]"
                />
              </label>

              <button
                onClick={saveEventTheme}
                disabled={savingEventTheme}
                className="w-full py-3 bg-[var(--brand-green)] text-white rounded-xl font-bold text-sm shadow-md hover:opacity-95 transition-all"
              >
                {savingEventTheme
                  ? "Saving..."
                  : "Save Event Theme"}
              </button>
                  
            </div>
          </div>
        </div>
      )}

      {/* ===== TEMPORARY SUBCATEGORY CONFIGURATION MODAL ===== */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--brand-light)] w-full max-w-2xl rounded-3xl p-6 md:p-8 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-black text-[var(--text-dark)]">
                  Temporary Packages
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Create as many temporary subcategories as you need.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowConfigModal(false);
                  resetTempForm();
                }}
                className="text-gray-400 hover:text-black font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl border-2 border-gray-100 bg-gray-50/50 mb-6">

              <h3 className="font-extrabold text-sm text-[var(--brand-green)] mb-4">
                {editingTempId
                  ? "Edit Temporary Subcategory"
                  : "Create New Temporary Subcategory"}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">

                <select
                  value={tempForm.type}
                  onChange={(e) =>
                    setTempForm((prev) => ({
                      ...prev,
                      type: e.target.value
                    }))
                  }
                  className="p-3 border border-gray-200 rounded-xl text-xs bg-white text-gray-800 outline-none font-medium"
                >
                  <option value="surprise">Surprise</option>
                  <option value="flower">Flowers</option>
                  <option value="decoration">Decoration</option>
                </select>

                <input
                  type="text"
                  placeholder="Name (AM)"
                  value={tempForm.name.am}
                  onChange={(e) =>
                    setTempForm((prev) => ({
                      ...prev,
                      name: {
                        ...prev.name,
                        am: e.target.value
                      }
                    }))
                  }
                  className="p-3 border border-gray-200 rounded-xl text-xs bg-white text-gray-800 outline-none font-medium"
                />

                <input
                  type="text"
                  placeholder="Name (EN)"
                  value={tempForm.name.en}
                  onChange={(e) =>
                    setTempForm((prev) => ({
                      ...prev,
                      name: {
                        ...prev.name,
                        en: e.target.value
                      }
                    }))
                  }
                  className="p-3 border border-gray-200 rounded-xl text-xs bg-white text-gray-800 outline-none font-medium"
                />

              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                <input
                  type="text"
                  placeholder="Name (OM)"
                  value={tempForm.name.om}
                  onChange={(e) =>
                    setTempForm((prev) => ({
                      ...prev,
                      name: {
                        ...prev.name,
                        om: e.target.value
                      }
                    }))
                  }
                  className="p-3 border border-gray-200 rounded-xl text-xs bg-white text-gray-800 outline-none font-medium"
                />

                <label className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tempForm.enabled}
                    onChange={(e) =>
                      setTempForm((prev) => ({
                        ...prev,
                        enabled: e.target.checked
                      }))
                    }
                    className="w-4 h-4 accent-[var(--brand-green)]"
                  />

                  <span className="text-xs font-bold text-gray-700">
                    Visible to customers
                  </span>
                </label>

              </div>

              <div className="flex gap-2 mt-4">

                <button
                  onClick={saveTempSubCategory}
                  className="flex-1 py-3 bg-[var(--brand-green)] text-white rounded-xl font-bold text-sm shadow-md hover:opacity-95 transition-all"
                >
                  {editingTempId
                    ? "Update"
                    : "Add Temporary Package"}
                </button>

                {editingTempId && (
                  <button
                    onClick={resetTempForm}
                    className="px-4 py-3 bg-gray-200 text-gray-700 rounded-xl font-bold text-sm hover:bg-gray-300 transition-all"
                  >
                    New
                  </button>
                )}

              </div>
            </div>

            <div className="space-y-3">

              <h3 className="font-extrabold text-sm text-gray-700">
                Existing Temporary Categories
              </h3>

              {tempSubCategories.length === 0 ? (
                <div className="p-5 text-center rounded-2xl bg-gray-50 border border-gray-100 text-xs text-gray-500">
                  No temporary subcategories created yet.
                </div>
              ) : (
                tempSubCategories.map((temp, index) => (
                  <div
                    key={`${temp.id}-${index}`}
                    className="p-4 rounded-2xl border border-gray-200 bg-white flex flex-col md:flex-row md:items-center gap-3 justify-between"
                  >

                    <div className="min-w-0">

                      <div className="flex items-center gap-2 flex-wrap">

                        <span className="font-black text-sm text-[var(--brand-green)]">
                          {temp.name.en ||
                            temp.name.am ||
                            temp.name.om ||
                            "Unnamed"}
                        </span>

                        <span className="text-[10px] uppercase font-bold px-2 py-1 rounded-full bg-gray-100 text-gray-500">
                          {temp.type}
                        </span>

                        <span
                          className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full ${
                            temp.enabled
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {temp.enabled ? "Visible" : "Hidden"}
                        </span>

                      </div>

                      <p className="text-[11px] text-gray-500 mt-1">
                        AM: {temp.name.am || "-"} · OM:{" "}
                        {temp.name.om || "-"}
                      </p>

                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">

                      <button
                        onClick={() =>
                          toggleTempSubCategory(temp)
                        }
                        className={`px-3 py-2 rounded-xl text-xs font-bold ${
                          temp.enabled
                            ? "bg-amber-100 text-amber-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {temp.enabled ? "Disable" : "Enable"}
                      </button>

                      <button
                        onClick={() =>
                          openTempConfigForEdit(temp)
                        }
                        className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100"
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </button>

                      <button
                        onClick={() =>
                          deleteTempSubCategory(temp.id)
                        }
                        className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>

                    </div>
                  </div>
                ))
              )}

            </div>
          </div>
        </div>
      )}

      {/* ===== DUPLICATE PACKAGE MODAL ===== */}
      {copyingProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--brand-light)] w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-black text-[var(--text-dark)]">
                  Duplicate Package
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Copy this package to another subcategory.
                </p>
              </div>
              <button
                onClick={() => {
                  setCopyingProduct(null);
                  setCopyTargetSub("");
                }}
                className="text-gray-400 hover:text-black font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 mb-4">
              <p className="text-xs font-bold text-gray-500">Current package</p>
              <p className="text-sm font-black text-[var(--brand-green)] mt-1">
                {Number(copyingProduct.price).toLocaleString()} ETB
              </p>
            </div>

            <label className="block text-xs font-bold text-gray-500 mb-1">
              Copy to subcategory
            </label>

            <select
              value={copyTargetSub}
              onChange={(e) => setCopyTargetSub(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl text-sm bg-white text-gray-800 outline-none mb-4"
            >
              <option value="">Select destination</option>
              {getSubCategories()
                .filter((cat) => cat !== "all" && cat !== copyingProduct.subCategory)
                .map((cat, index) => {
                  const temp = tempSubCategories.find((item) => item.id === cat);
                  return (
                    <option key={`${cat}-${index}`} value={cat}>
                      {temp
                        ? (temp.name.en || temp.name.am || temp.name.om || "Special").toUpperCase()
                        : cat.toUpperCase()}
                    </option>
                  );
                })}
            </select>

            <button
              onClick={duplicateProduct}
              disabled={!copyTargetSub}
              className="w-full py-3 bg-[var(--brand-green)] text-white rounded-xl font-bold text-sm disabled:opacity-40"
            >
              Duplicate Package
            </button>
          </div>
        </div>
      )}

      {/* ===== MAIN CONTENT AREA ===== */}
      <main id="admin-inventory" className="admin-main relative z-[2] mx-auto w-full max-w-7xl flex-grow px-4 pb-16 pt-7 sm:px-6 sm:pt-9 lg:px-10 scroll-mt-36">
        {!isAdding && (
          <>
            {/* PAGE INTRO */}
            <div className="mb-7 md:mb-9">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold)] md:text-xs">Welcome back</p>
                  <h1 className="text-2xl font-black tracking-tight text-[var(--text-primary)] md:text-4xl">Dashboard</h1>
                  <p className="mt-2 text-xs text-[var(--text-muted)] md:text-sm">Monitor your store and manage your packages.</p>
                </div>
                <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-[var(--brand-gold)] transition-opacity hover:opacity-75">
                  View Storefront <ArrowUpRight size={15} />
                </a>
              </div>
            </div>

            {/* ANALYTICS */}
            <div id="admin-overview" className="admin-stats-grid mb-9 grid grid-cols-1 gap-3 scroll-mt-36 sm:grid-cols-3 md:gap-5">
              <div className="admin-stat-card rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm md:p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--brand-gold)]"><Users size={19} /></span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Store traffic</span>
                </div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">Store Visits</p>
                <p className="mt-1 text-2xl font-black tabular-nums text-[var(--text-primary)] md:text-3xl">{analytics.totalPageViews.toLocaleString()}</p>
              </div>

              <div className="admin-stat-card rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm md:p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--brand-gold)]"><ShoppingCart size={19} /></span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Customer interest</span>
                </div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">Orders Initiated</p>
                <p className="mt-1 text-2xl font-black tabular-nums text-[var(--brand-gold)] md:text-3xl">{analytics.totalOrdersClicked.toLocaleString()}</p>
              </div>

              <div className="admin-stat-card rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm md:p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400"><TrendingUp size={19} /></span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Engagement</span>
                </div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">Conversion</p>
                <p className="mt-1 text-2xl font-black tabular-nums text-emerald-600 dark:text-emerald-400 md:text-3xl">{conversionRate}%</p>
              </div>
            </div>
          </>
        )}

        {/* INVENTORY HEADING */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--brand-gold)] md:text-xs">{isAdding ? "Package editor" : "Your catalog"}</p>
            <h2 className="text-xl font-black text-[var(--text-primary)] md:text-2xl">{isAdding ? `${editingId ? "Edit" : "Add"} ${activeTab.toUpperCase()}` : "Manage Inventory"}</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{isAdding ? "Enter package details and upload its images." : "Choose a collection to manage its packages."}</p>
          </div>
          {!isAdding && <div className="text-xs font-semibold text-[var(--text-muted)]">{products.length} {products.length === 1 ? "package" : "packages"} shown</div>}
        </div>

        {!isAdding && (
          <>
            {/* CATEGORY TABS */}
            <div className="admin-tabs mb-4 flex gap-2 overflow-x-auto py-1 scrollbar-none">
              {[
                { id: "surprise", label: "Surprise" },
                { id: "flower", label: "Flowers" },
                { id: "decoration", label: "Decoration" }
              ].map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`admin-tab-pill flex-shrink-0 ${activeTab === tab.id ? "is-active" : ""}`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* SUBCATEGORY + SORT */}
            <div className="admin-subcategory-toolbar mb-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 shadow-sm md:p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="hidden flex-shrink-0 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] sm:block">Filter:</span>
                  <div className="flex min-w-0 items-center gap-2 overflow-x-auto pb-1 scrollbar-none lg:pb-0">
                    {getSubCategories().map((sub) => {
                      const temp = tempSubCategories.find((item) => item.id === sub);
                      const isTemp = !!temp;
                      const label = isTemp ? (temp?.name?.en || temp?.name?.am || "Special") : sub === "all" ? "All" : sub;
                      return (
                        <button key={sub} draggable onDragStart={() => setDraggedSub(sub)} onDragOver={(e) => e.preventDefault()} onDrop={() => handleSubDrop(sub)} onClick={() => setActiveSub(sub)} title="Drag to change position" className={`admin-subcategory-pill flex-shrink-0 ${activeSub === sub ? "is-active" : isTemp ? "is-temporary" : ""}`}>
                          {label === "all" ? "All" : label.replace(/\b\w/g, (char) => char.toUpperCase())}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <select value={sortOption} onChange={(e) => { setSortOption(e.target.value); setProducts((prev) => sortProductList(prev)); }} className="admin-sort-control w-full self-start rounded-full border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-4 py-2.5 text-xs font-bold text-[var(--text-secondary)] outline-none focus:border-[var(--brand-gold)] lg:w-auto lg:self-auto" title="Sort package list">
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="priceLow">Price: Low to High</option>
                  <option value="priceHigh">Price: High to Low</option>
                </select>
              </div>
            </div>
          </>
        )}

        {isAdding ? (

          <form
            onSubmit={async (e) => {
              e.preventDefault();

              if (product.images.length === 0) {
                return alert("Please upload at least one image!");
              }

              setLoading(true);

              const productData = {
                ...product,
                price: Number(product.price)
              };

              if (editingId) {
                await updateDoc(
                  doc(db, "products", editingId),
                  productData
                );
              } else {
                await addDoc(collection(db, "products"), {
                  ...productData,
                  visible: true,
                  createdAt: serverTimestamp()
                });
              }

              setProduct(getInitialFormState());
              setEditingId(null);
              setIsAdding(false);
              fetchProducts();
              setLoading(false);
            }}
            className="admin-form max-w-xl mx-auto bg-[var(--brand-light)] p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100"
          >

            <h2 className="text-xl md:text-2xl font-bold mb-6 text-[var(--text-dark)]">
              {editingId ? "Edit" : "Add"}{" "}
              {activeTab.toUpperCase()}
            </h2>

            <label className="block text-xs font-bold text-gray-500 mb-1">
              Subcategory
            </label>

            <select
              className="w-full p-3.5 mb-4 border-2 border-gray-200 rounded-2xl bg-[var(--brand-light)] text-[var(--text-dark)] font-medium focus:border-[var(--brand-green)] outline-none text-sm"
              value={product.subCategory || ""}
              onChange={(e) =>
                setProduct({
                  ...product,
                  subCategory: e.target.value
                })
              }
              required
            >
              <option value="" disabled>
                Select Subcategory
              </option>

              {getSubCategories()
                .filter((c) => c !== "all")
                .map((cat, index) => {
                  const temp = tempSubCategories.find(
                    (item) => item.id === cat
                  );

                  return (
                    <option key={`${cat}-${index}`} value={cat}>
                      {temp
                        ? (
                            temp.name.en ||
                            temp.name.am ||
                            temp.name.om ||
                            "Special"
                          ).toUpperCase()
                        : cat.toUpperCase()}
                    </option>
                  );
                })}
            </select>

            <label className="block text-xs font-bold text-gray-500 mb-1">
              Price (ETB)
            </label>

            <input
              className="w-full p-3.5 mb-4 border-2 border-gray-200 rounded-2xl bg-[var(--brand-light)] text-[var(--text-dark)] font-medium placeholder-gray-400 focus:border-[var(--brand-green)] outline-none text-sm"
              type="number"
              placeholder="e.g. 1500"
              value={product.price}
              onChange={(e) =>
                setProduct({
                  ...product,
                  price: e.target.value
                })
              }
              required
            />

            <div className="space-y-3 mb-4">

              <label className="block text-xs font-bold text-gray-500 mb-1">
                Descriptions (Multi-language)
              </label>

              {["am", "en", "om"].map((lang) => (
                <textarea
                  key={lang}
                  className="w-full p-3 border-2 border-gray-200 rounded-2xl bg-[var(--brand-light)] text-[var(--text-dark)] font-medium placeholder-gray-400 h-20 focus:border-[var(--brand-green)] outline-none text-xs md:text-sm"
                  placeholder={`Description (${lang.toUpperCase()})`}
                  value={
                    product.description[
                      lang as keyof typeof product.description
                    ]
                  }
                  onChange={(e) =>
                    setProduct({
                      ...product,
                      description: {
                        ...product.description,
                        [lang]: e.target.value
                      }
                    })
                  }
                  required={lang === "am"}
                />
              ))}

            </div>

            <div className="mb-6">

              <label className="block text-xs font-bold text-[var(--text-dark)] mb-2">
                Images (
                {product.images.length}/
                {activeTab === "surprise" ? "1" : "3"})
              </label>

              <div className="flex gap-2 mb-2 flex-wrap">

                {product.images.map((url, i) => (
                  <div
                    key={`${url}-${i}`}
                    className="relative w-16 h-16 md:w-20 md:h-20"
                  >
                    <img
                      src={url}
                      className="w-full h-full object-cover rounded-xl shadow-sm"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center shadow"
                    >
                      ✕
                    </button>
                  </div>
                ))}

              </div>

              {(activeTab === "surprise"
                ? product.images.length < 1
                : product.images.length < 3) && (

                <CldUploadWidget
                  uploadPreset={siteConfig.uploadPreset}
                  onSuccess={(res: any) => {
                    setProduct((prev) => ({
                      ...prev,
                      images: [
                        ...prev.images,
                        res.info.secure_url
                      ]
                    }));

                    document.body.style.overflow = "auto";
                    document.body.style.position = "static";
                  }}
                >
                  {({ open }) => (
                    <button
                      type="button"
                      onClick={() => {
                        open();
                      }}
                      className="w-full py-3 bg-[var(--text-dark)] text-[var(--brand-light)] rounded-2xl font-bold text-xs md:text-sm shadow-md hover:bg-black transition-all"
                    >
                      Upload Image{" "}
                      {activeTab === "surprise"
                        ? ""
                        : product.images.length + 1}
                    </button>
                  )}
                </CldUploadWidget>

              )}

            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[var(--brand-green)] text-white rounded-2xl font-bold text-sm md:text-base shadow-lg hover:opacity-95 transition-all"
            >
              {loading ? "Saving..." : "Save Product"}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
                setProduct(getInitialFormState());
              }}
              className="w-full mt-2 py-2 text-gray-500 text-xs font-semibold hover:text-black"
            >
              Cancel
            </button>

          </form>

        ) : (

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 md:gap-6">
            {products.length === 0 ? (
              <div className="col-span-full rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-16 text-center">
                <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--brand-gold)]"><Package size={25} /></span>
                <h3 className="text-base font-bold text-[var(--text-primary)]">No packages found</h3>
                <p className="mt-2 text-xs text-[var(--text-muted)]">There are no packages in this category yet.</p>
                <button onClick={() => { setProduct(getInitialFormState()); setIsAdding(true); }} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--brand-gold)] px-5 py-2.5 text-xs font-bold text-[var(--text-on-gold)]"><Plus size={15} />Add Package</button>
              </div>
            ) : products.map((p, index) => {
              const sub = tempSubCategories.find((item) => item.id === p.subCategory);
              const categoryLabel = sub?.name?.en || sub?.name?.am || p.subCategory || "Uncategorized";
              const titlePrefix = p.type === "flower" ? "FLW" : p.type === "decoration" ? "DEC" : "PKG";

              return (
                <article key={p.id} className={`admin-product-card theme-card group overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md md:rounded-[26px] ${p.visible === false ? "opacity-60" : ""} ${eventAnimation ? "theme-animate" : ""}`}>
                  <div className="relative aspect-[4/4.2] overflow-hidden bg-[var(--surface-secondary)]">
                    {p.images?.[0] ? <img src={p.images[0]} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" alt={`Package ${index + 1}`} /> : <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]"><ImagePlus size={28} /></div>}
                    <div className="absolute left-2.5 right-2.5 top-2.5 flex items-start justify-between gap-2">
                      <span className="max-w-[80%] truncate rounded-full border border-white/25 bg-[#2f794e] px-2.5 py-1.5 text-[9px] font-bold text-white shadow-md backdrop-blur-md md:text-[10px]">{categoryLabel}</span>
                      {p.visible === false && <span className="rounded-full bg-red-600/90 px-2 py-1.5 text-[9px] font-bold text-white">Hidden</span>}
                    </div>
                  </div>

                  <div className="p-3 sm:p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[var(--text-muted)] md:text-[10px]">{titlePrefix} {index + 1}</span>
                      <span className="text-[9px] font-semibold text-[var(--text-muted)]">{p.images?.length || 0} {p.images?.length === 1 ? "image" : "images"}</span>
                    </div>
                    {p.type !== "decoration" && <p className="mb-2 text-base font-black text-[var(--brand-gold)] md:text-lg">{Number(p.price).toLocaleString()} <span className="text-[10px] font-bold md:text-xs">ETB</span></p>}
                    <p className="min-h-[42px] line-clamp-3 text-[10px] leading-relaxed text-[var(--text-secondary)] sm:text-xs">{p.description?.am || p.description?.en || "መግለጫ የለም"}</p>
                    <div className="mt-3 grid grid-cols-4 gap-1.5 border-t border-[var(--border-subtle)] pt-3">
                      <button onClick={() => toggleVisibility(p.id, p.visible)} className={`flex h-9 items-center justify-center rounded-xl transition-all ${p.visible === false ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400" : "bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--brand-gold)]"}`} title="Toggle visibility">{p.visible === false ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                      <button onClick={() => handleEdit(p)} className="flex h-9 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-secondary)] transition-all hover:text-[var(--brand-gold)]" title="Edit package"><Pencil size={15} /></button>
                      <button onClick={() => { setCopyingProduct(p); setCopyTargetSub(""); }} className="flex h-9 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--text-secondary)] transition-all hover:text-[var(--brand-gold)]" title="Duplicate package"><Copy size={15} /></button>
                      <button onClick={() => handleDelete(p.id)} className="flex h-9 items-center justify-center rounded-xl bg-red-50 text-red-600 transition-all hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400" title="Delete package"><Trash2 size={15} /></button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

      </main>

      {/* ===== CLASSIC FOOTER ===== */}
      <footer className="admin-footer mt-12 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-8 text-[var(--text-secondary)] md:px-6 lg:px-10">

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">

          <div>
           <h3 className="text-base font-bold text-[var(--brand-gold)]">
              {siteConfig.name.en.split(" ")[0]} Admin Panel
            </h3>

            <p className="text-xs text-gray-400">
              Secure catalog and order tracking system.
            </p>
          </div>

          <div className="text-xs text-gray-400 flex flex-col items-center md:items-end gap-1.5">

            <p className="flex items-center justify-center md:justify-end gap-1.5">
              Developed by{" "}
              <a
                href="https://t.me/temesgenwalelign"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--brand-gold)] font-bold hover:underline"
              >
                Temesgen Walelgn
              </a>
              <span className="text-gray-600">|</span>
              <a
                href="tel:+251993370491"
                className="inline-flex items-center gap-1 text-gray-300 hover:text-[var(--brand-gold)] transition-colors"
                title="Call Developer"
              >
                <svg className="w-3.5 h-3.5 fill-current text-[var(--brand-gold)]" viewBox="0 0 24 24">
                  <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                </svg>
                <span className="font-semibold">+251 993 370 491</span>
              </a>
            </p>

            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${siteConfig.mapSearchQuery}`}
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-1.5 mt-1 hover:text-[var(--brand-gold)] transition-colors"
            >
              <svg className="w-3.5 h-3.5 text-[var(--brand-gold)]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              {siteConfig.locationName.en}
            </a>

            <p className="text-gray-500 mt-2">
              © {new Date().getFullYear()} {siteConfig.name.en}. All rights reserved.
            </p>

          </div>

        </div>
      </footer>

    </div>
  );
}
