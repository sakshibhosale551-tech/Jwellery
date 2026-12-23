import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { BarChart3, Boxes, CircleDollarSign, FileText, FolderKanban, Image, LayoutDashboard, LogOut, Pencil, Plus, Search, ShoppingBag, Trash2, Upload, Users, X } from "lucide-react";
import {
  apiRequest,
  emptyProductDraft,
  productDraftPayload,
  uploadFilesWithProgress,
} from "../data/mongodb-api";
import type { AdminProduct, ApiCategory, ProductDraft } from "../data/mongodb-api";
import { ProductImage } from "../components/ProductImage";
import { AdminOperations } from "./AdminOperations";

interface AdminPageProps {
  onCatalogueChanged: () => Promise<void>;
}

interface AdminIdentity {
  id: string;
  email: string;
  role: "admin";
}

function draftFromProduct(product: AdminProduct): ProductDraft {
  return {
    categoryId: product.categoryId || "",
    code: product.code,
    name: product.name,
    description: product.description,
    price: product.price ?? null,
    discountPrice: product.discountPrice ?? null,
    currency: product.currency || "INR",
    material: product.material,
    purity: product.purity,
    weight: product.weight,
    gemstone: product.gemstone,
    sizes: product.sizes ?? [],
    stockQuantity: product.stockQuantity ?? 0,
    isSample: product.isSample ?? false,
    availability: product.isAvailable,
    isPublished: product.isPublished,
    isFeatured: Boolean(product.featured),
    isNewArrival: Boolean(product.newArrival),
    isBestseller: Boolean(product.bestseller),
  };
}

function errorMessage(cause: unknown, fallback: string) {
  return cause instanceof Error ? cause.message : fallback;
}

export function AdminPage({ onCatalogueChanged }: AdminPageProps) {
  const [admin, setAdmin] = useState<AdminIdentity | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [stats, setStats] = useState<{ orders: number; customers: number; paidRevenue: number; lowStock: number } | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(emptyProductDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [replaceImages, setReplaceImages] = useState(false);
  const [categoryDraft, setCategoryDraft] = useState({ name: "", slug: "", sortOrder: 0 });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [productSearch, setProductSearch] = useState("");
  const [dataLoading, setDataLoading] = useState(false);
  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    return query ? products.filter((product) => `${product.name} ${product.code} ${product.category}`.toLowerCase().includes(query)) : products;
  }, [products, productSearch]);
  const imagePreviews = useMemo(() => images.map((file) => URL.createObjectURL(file)), [images]);

  useEffect(() => () => imagePreviews.forEach((url) => URL.revokeObjectURL(url)), [imagePreviews]);

  const loadAdminData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [{ items: productRows }, { items: categoryRows }, dashboard] = await Promise.all([
        apiRequest<{ items: AdminProduct[] }>("/admin/products"),
        apiRequest<{ items: ApiCategory[] }>("/categories"),
        apiRequest<{ orders: number; customers: number; paidRevenue: number; lowStock: number }>("/admin/dashboard"),
      ]);
      setProducts(productRows);
      setCategories(categoryRows);
      setStats(dashboard);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void apiRequest<{ admin: AdminIdentity }>("/auth/session")
      .then(({ admin: identity }) => {
        if (active) setAdmin(identity);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if ((cause as { status?: number })?.status !== 401) {
          setError(errorMessage(cause, "Could not connect to the MongoDB API."));
        }
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!admin) return;
    void loadAdminData().catch((cause: unknown) => {
      setError(errorMessage(cause, "Could not load admin data."));
    });
  }, [admin, loadAdminData]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest<{ admin: AdminIdentity }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setAdmin(result.admin);
      setPassword("");
    } catch (cause) {
      setError(errorMessage(cause, "Could not sign in."));
    } finally {
      setBusy(false);
    }
  }

  function editProduct(product: AdminProduct) {
    setEditingId(product.id);
    setDraft(draftFromProduct(product));
    setImages([]);
    setReplaceImages(false);
    setNotice("");
    setError("");
  }

  function resetDraft() {
    setEditingId(null);
    setDraft(emptyProductDraft);
    setImages([]);
    setReplaceImages(false);
    setNotice("");
  }

  function editCategory(category: ApiCategory) {
    setEditingCategoryId(category.id);
    setCategoryDraft({ name: category.name, slug: category.slug, sortOrder: category.sortOrder });
    setCategoryFormOpen(true);
  }

  function resetCategoryDraft() {
    setEditingCategoryId(null);
    setCategoryDraft({ name: "", slug: "", sortOrder: categories.length });
    setCategoryFormOpen(false);
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        name: categoryDraft.name.trim(),
        slug: categoryDraft.slug.trim(),
        sortOrder: Number(categoryDraft.sortOrder),
      };
      if (editingCategoryId) {
        await apiRequest(`/admin/categories/${editingCategoryId}`, { method: "PATCH", body: JSON.stringify(payload) });
      } else {
        await apiRequest("/admin/categories", { method: "POST", body: JSON.stringify(payload) });
      }
      await loadAdminData();
      await onCatalogueChanged();
      setNotice(editingCategoryId ? "Category updated." : "Category created.");
      resetCategoryDraft();
    } catch (cause) {
      setError(errorMessage(cause, "Category could not be saved."));
    } finally {
      setBusy(false);
    }
  }

  async function removeCategory(category: ApiCategory) {
    if (!window.confirm(`Delete the ${category.name} category?`)) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest(`/admin/categories/${category.id}`, { method: "DELETE" });
      await loadAdminData();
      await onCatalogueChanged();
      if (editingCategoryId === category.id) resetCategoryDraft();
      setNotice(`${category.name} category deleted.`);
    } catch (cause) {
      setError(errorMessage(cause, "Category could not be deleted."));
    } finally {
      setBusy(false);
    }
  }

  async function removeProductImage(product: AdminProduct, imageId: string) {
    setBusy(true);
    setError("");
    try {
      await apiRequest(`/admin/products/${product.id}/images/${imageId}`, { method: "DELETE" });
      await loadAdminData();
      await onCatalogueChanged();
    } catch (cause) {
      setError(errorMessage(cause, "Image could not be removed."));
    } finally {
      setBusy(false);
    }
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const existingProduct = editingId ? products.find((product) => product.id === editingId) : undefined;
    if (draft.isPublished && !draft.isSample && !images.length && !existingProduct?.gallery.length) {
      setError("Add at least one product image before publishing this product.");
      return;
    }
    if (images.some((image) => image.size > 8 * 1024 * 1024)) {
      setError("Each image must be 8 MB or smaller.");
      return;
    }
    if (images.length > 12) {
      setError("Choose no more than 12 images at a time.");
      return;
    }
    if (images.some((image) => !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(image.type))) {
      setError("Choose JPEG, PNG, WebP, or AVIF image files.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = productDraftPayload({ ...draft, isPublished: false });
      let productId = editingId;
      if (productId) {
        await apiRequest(`/admin/products/${productId}`, { method: "PATCH", body: JSON.stringify(payload) });
      } else {
        const result = await apiRequest<{ product: AdminProduct }>("/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        productId = result.product.id;
      }
      if (images.length && productId) {
        const form = new FormData();
        for (const image of images) form.append("images", image);
        setUploadProgress(0);
        await uploadFilesWithProgress(`/admin/products/${productId}/images`, form, setUploadProgress);
      }
      if (replaceImages && images.length && existingProduct && productId) {
        for (const image of existingProduct.images) {
          await apiRequest(`/admin/products/${productId}/images/${image.id}`, { method: "DELETE" });
        }
      }
      if (draft.isPublished && productId) {
        await apiRequest(`/admin/products/${productId}`, {
          method: "PATCH",
          body: JSON.stringify({ isPublished: true }),
        });
      }
      await loadAdminData();
      await onCatalogueChanged();
      setNotice(draft.isPublished ? "Product saved and published." : "Product saved as a draft.");
      resetDraft();
    } catch (cause) {
      setError(errorMessage(cause, "Product could not be saved."));
    } finally {
      setUploadProgress(null);
      setBusy(false);
    }
  }

  async function removeProduct(product: AdminProduct) {
    if (!window.confirm(`Delete ${product.name}? This also removes its stored images.`)) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest(`/admin/products/${product.id}`, { method: "DELETE" });
      await loadAdminData();
      await onCatalogueChanged();
      if (editingId === product.id) resetDraft();
      setNotice(`${product.name} deleted.`);
    } catch (cause) {
      setError(errorMessage(cause, "Product could not be deleted."));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      setAdmin(null);
      setProducts([]);
      setCategories([]);
      resetDraft();
    } catch (cause) {
      setError(errorMessage(cause, "Could not sign out."));
    }
  }

  if (!authChecked) return <main className="px-5 py-20 text-center text-sm text-[#6E6A64]">Checking staff access…</main>;

  if (!admin) {
    return (
      <main className="mx-auto max-w-md px-5 py-16">
        <div className="mb-5 flex justify-center">
          <img src="/soul-shine-logo.png" alt="Soul Shine Jewels LLP" className="h-auto w-[110px] object-contain sm:w-[140px]" />
        </div>
        <p className="text-[9px] font-semibold tracking-[0.16em] text-[#9F804B]">AUTHORIZED STAFF</p>
        <h1 className="mt-2 font-serif text-4xl text-[#252525]">Catalogue admin</h1>
        <p className="mt-3 text-xs leading-5 text-[#6E6A64]">Sign in with an admin account configured on the server. Only authorized staff can edit catalogue data.</p>
        <form onSubmit={signIn} className="mt-7 grid gap-4 border border-[#E5E0D6] p-6">
          <label className="grid gap-1.5 text-[11px] text-[#494743]">Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.currentTarget.value)} className="h-11 border-b border-[#D7D0C4] px-1 text-sm outline-none focus:border-[#101B32]" /></label>
          <label className="grid gap-1.5 text-[11px] text-[#494743]">Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.currentTarget.value)} className="h-11 border-b border-[#D7D0C4] px-1 text-sm outline-none focus:border-[#101B32]" /></label>
          <button disabled={busy} className="min-h-11 bg-[#101B32] px-5 text-xs text-white disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
          {error && <p role="alert" className="text-xs text-red-800">{error}</p>}
        </form>
      </main>
    );
  }

  const adminSections = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Products", icon: ShoppingBag },
    { label: "Categories", icon: FolderKanban },
    { label: "Orders", icon: Boxes },
    { label: "Customers", icon: Users },
    { label: "Gallery", icon: Image },
    { label: "Sales reports", icon: BarChart3 },
    { label: "Website content", icon: FileText },
  ];

  return (
    <main className="mx-auto max-w-[1560px] px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#E5E0D6] bg-white px-5 py-4 sm:px-6">
        <div className="flex items-center gap-4">
          <img src="/soul-shine-logo.png" alt="Soul Shine Jewels LLP" className="size-12 shrink-0 object-contain sm:size-14" />
          <div><p className="text-[9px] font-semibold tracking-[0.16em] text-[#9F804B]">SOUL SHINE JEWELS LLP · ADMINISTRATION</p><h1 className="mt-1 font-serif text-3xl text-[#252525]">Store admin</h1><p className="mt-1 text-xs text-[#6E6A64]">Signed in as {admin.email}</p></div>
        </div>
        <button type="button" onClick={() => void signOut()} className="inline-flex min-h-10 items-center gap-2 border border-[#D7D0C4] px-4 text-xs text-[#101B32] hover:bg-[#FAF8F3]"><LogOut size={15} /> Sign out</button>
      </div>
      <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="h-fit border border-[#E5E0D6] bg-white p-3 lg:sticky lg:top-6">
          <p className="px-3 pb-2 pt-1 text-[9px] font-semibold tracking-[0.14em] text-[#928a95]">STORE MANAGEMENT</p>
          <nav aria-label="Admin sections" className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
            {adminSections.map(({ label, icon: Icon }) => <button key={label} type="button" onClick={() => setActiveSection(label)} aria-current={activeSection === label ? "page" : undefined} className={`flex min-h-10 items-center gap-2 px-3 text-left text-[11px] transition-colors ${activeSection === label ? "bg-[#101B32] text-white" : "text-[#5f5762] hover:bg-[#F1EBDD]"}`}><Icon size={15} />{label}</button>)}
          </nav>
          <div className="mt-4 border-t border-[#E5E0D6] px-3 pt-3 text-[10px] leading-4 text-[#80796F]">Protected by your existing admin session. Changes are saved through the MongoDB API.</div>
        </aside>
        <section className="min-w-0">
          {(error || notice) && <p role={error ? "alert" : "status"} className={`mb-5 border px-4 py-3 text-xs ${error ? "border-red-200 bg-red-50 text-red-800" : "border-[#d8e5d8] bg-[#f4faf3] text-[#355c37]"}`}>{error || notice}</p>}
          {activeSection === "Dashboard" && <>
            <div className="mb-5"><p className="text-[9px] font-semibold tracking-[0.16em] text-[#9F804B]">OVERVIEW</p><h2 className="mt-1 font-serif text-3xl text-[#252525]">Dashboard</h2><p className="mt-1 text-xs text-[#6E6A64]">Live catalogue figures from the connected store API.</p></div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
              { label: "Total products", value: dataLoading ? "…" : products.length, icon: ShoppingBag, foot: "All catalogue records" },
                { label: "Orders", value: dataLoading ? "…" : stats?.orders ?? 0, icon: Boxes, foot: "Orders in MongoDB" },
                { label: "Customers", value: dataLoading ? "…" : stats?.customers ?? 0, icon: Users, foot: "Active customer accounts" },
                { label: "Paid revenue", value: dataLoading ? "…" : `₹${(stats?.paidRevenue ?? 0).toLocaleString("en-IN")}`, icon: CircleDollarSign, foot: `${stats?.lowStock ?? 0} published items at low stock` },
              ].map(({ label, value, icon: Icon, foot }) => <article key={label} className="border border-[#E5E0D6] bg-white p-5"><div className="flex items-start justify-between"><span className="text-xs text-[#6E6A64]">{label}</span><span className="grid size-9 place-items-center bg-[#F1EBDD] text-[#9F804B]"><Icon size={17} /></span></div><p className="mt-4 font-serif text-3xl text-[#252525]">{value}</p><p className="mt-1 text-[10px] text-[#80796F]">{foot}</p></article>)}
            </div>
            <div className="mt-5 grid gap-4 xl:grid-cols-2">
              <article className="border border-[#E5E0D6] bg-white p-5"><div className="flex items-center justify-between"><div><h3 className="font-serif text-xl text-[#252525]">Catalogue health</h3><p className="mt-1 text-[10px] text-[#80796F]">Current product publication status</p></div><button type="button" onClick={() => setActiveSection("Products")} className="text-[10px] text-[#101B32] underline">Manage products</button></div><div className="mt-5 grid grid-cols-2 gap-3"><div className="bg-[#FAF8F3] p-4"><span className="text-[10px] text-[#6E6A64]">Available for sale</span><p className="mt-1 font-serif text-2xl text-[#252525]">{dataLoading ? "…" : products.filter((product) => product.isAvailable).length}</p></div><div className="bg-[#FAF8F3] p-4"><span className="text-[10px] text-[#6E6A64]">Unavailable</span><p className="mt-1 font-serif text-2xl text-[#252525]">{dataLoading ? "…" : products.filter((product) => !product.isAvailable).length}</p></div></div></article>
              <article className="border border-[#E5E0D6] bg-white p-5"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center bg-[#F1EBDD] text-[#9F804B]"><CircleDollarSign size={17} /></span><div><h3 className="font-serif text-xl text-[#252525]">Sales performance</h3><p className="text-[10px] text-[#80796F]">Order and paid revenue records</p></div></div><div className="mt-4 border border-dashed border-[#D7D0C4] bg-[#FAF8F3] p-4 text-xs leading-5 text-[#6E6A64]">Open Sales reports for actual orders and verified paid totals. Checkout orders remain unpaid until payment is independently confirmed.</div></article>
            </div>
            <article className="mt-5 border border-[#E5E0D6] bg-white p-5"><div className="flex items-center justify-between gap-3"><div><h3 className="font-serif text-xl text-[#252525]">Recently managed products</h3><p className="mt-1 text-[10px] text-[#80796F]">Latest records returned by the catalogue API</p></div><button type="button" onClick={() => setActiveSection("Products")} className="text-[10px] text-[#101B32] underline">View all</button></div>{dataLoading ? <p className="mt-4 animate-pulse text-xs text-[#80796F]">Loading catalogue…</p> : products.length ? <div className="mt-4 divide-y divide-[#E5E0D6]">{products.slice(0, 5).map((product) => <div key={product.id} className="flex items-center justify-between gap-3 py-3 text-xs"><div><span className="font-medium text-[#252525]">{product.name}</span><span className="ml-2 text-[#80796F]">{product.code}</span></div><span className="text-[#6E6A64]">{product.isSample ? "Demo inventory" : product.isPublished ? "Published" : "Draft"}</span></div>)}</div> : <p className="mt-4 text-xs text-[#80796F]">No products in the catalogue yet.</p>}</article>
          </>}

          {activeSection === "Categories" && <section className="border border-[#E5E0D6] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-serif text-2xl text-[#252525]">Categories ({categories.length})</h2><p className="mt-1 text-xs text-[#6E6A64]">Customer navigation and filters use these MongoDB category names.</p></div>
          <button type="button" onClick={() => { resetCategoryDraft(); setCategoryFormOpen(true); }} className="inline-flex min-h-9 items-center gap-2 border border-[#C5A46D] px-3 text-xs text-[#101B32]"><Plus size={14} /> Add category</button>
        </div>
        {categories.length ? <ul className="mt-4 flex flex-wrap gap-2">{categories.map((category) => <li key={category.id} className="inline-flex items-center gap-2 border border-[#E5E0D6] bg-[#FAF8F3] px-3 py-2 text-xs text-[#494743]"><span>{category.name}</span><button type="button" onClick={() => editCategory(category)} aria-label={`Edit ${category.name}`} className="text-[#101B32]"><Pencil size={13} /></button><button type="button" onClick={() => void removeCategory(category)} aria-label={`Delete ${category.name}`} className="text-[#8b4b4b]"><Trash2 size={13} /></button></li>)}</ul> : <p className="mt-4 text-xs text-[#80796F]">No categories have been added yet. Create one before adding products.</p>}
        {categoryFormOpen && <form onSubmit={saveCategory} className="mt-5 grid gap-3 border-t border-[#E5E0D6] pt-5 sm:grid-cols-[1fr_1fr_120px_auto_auto] sm:items-end">
          <label className="grid gap-1 text-[10px] text-[#625E58]">Category name<input required maxLength={120} value={categoryDraft.name} onChange={(event) => { const name = event.currentTarget.value; setCategoryDraft((current) => ({ ...current, name, ...(!editingCategoryId ? { slug: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") } : {}) })); }} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" /></label>
          <label className="grid gap-1 text-[10px] text-[#625E58]">URL slug<input required maxLength={80} pattern="[A-Za-z0-9][A-Za-z0-9_-]*" value={categoryDraft.slug} onChange={(event) => setCategoryDraft({ ...categoryDraft, slug: event.currentTarget.value })} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" /></label>
          <label className="grid gap-1 text-[10px] text-[#625E58]">Sort order<input type="number" min="0" step="1" required value={categoryDraft.sortOrder} onChange={(event) => setCategoryDraft({ ...categoryDraft, sortOrder: Number(event.currentTarget.value) })} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" /></label>
          <button disabled={busy} className="inline-flex min-h-10 items-center justify-center gap-1 bg-[#101B32] px-4 text-xs text-white disabled:opacity-60">{editingCategoryId ? "Save" : "Create"}</button>
          <button type="button" onClick={resetCategoryDraft} className="inline-flex min-h-10 items-center justify-center gap-1 px-3 text-xs text-[#6E6A64]"><X size={14} /> Cancel</button>
        </form>}
      </section>}
      {activeSection === "Products" && <div className="grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]">
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-[9px] font-semibold tracking-[0.16em] text-[#9F804B]">CATALOGUE</p><h2 className="mt-1 font-serif text-3xl text-[#252525]">Products <span className="text-xl text-[#80796F]">({products.length})</span></h2></div><button type="button" onClick={resetDraft} className="inline-flex min-h-10 items-center gap-2 border border-[#C5A46D] px-4 text-xs text-[#101B32]"><Plus size={15} /> Add product</button></div>
          <label className="mb-3 flex h-10 items-center gap-2 border border-[#E5E0D6] bg-white px-3 text-[#80796F]"><Search size={15} /><input value={productSearch} onChange={(event) => setProductSearch(event.currentTarget.value)} placeholder="Search by product, code, or category" className="min-w-0 flex-1 text-xs text-[#252525] outline-none placeholder:text-[#aaa3ac]" /></label>
          <div className="overflow-x-auto border border-[#E5E0D6] bg-white"><table className="w-full min-w-[620px] text-left text-xs"><thead className="bg-[#F1EBDD]"><tr>{["Product", "Code", "Status", "Availability", "Actions"].map((label) => <th key={label} className="p-3 text-[9px] font-semibold tracking-wide text-[#6c6470]">{label}</th>)}</tr></thead><tbody>{dataLoading ? <tr><td colSpan={5} className="p-8 text-center text-xs text-[#80796F]">Loading products…</td></tr> : filteredProducts.length ? filteredProducts.map((product) => <tr key={product.id} className="border-t border-[#E5E0D6]"><td className="p-3"><span className="font-medium text-[#252525]">{product.name}</span><span className="mt-1 block text-[10px] text-[#817a84]">{product.category}</span></td><td className="p-3 text-[#6E6A64]">{product.code}</td><td className="p-3">{product.isSample ? "Demo inventory" : product.isPublished ? "Published" : "Draft"}</td><td className="p-3">{product.isAvailable ? "Available" : "Unavailable"}</td><td className="p-3"><div className="flex gap-3"><button type="button" onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`} className="text-[#101B32]"><Pencil size={15} /></button><button type="button" onClick={() => void removeProduct(product)} aria-label={`Delete ${product.name}`} className="text-red-700"><Trash2 size={15} /></button></div></td></tr>) : <tr><td colSpan={5} className="p-8 text-center text-xs text-[#80796F]">{products.length ? "No products match this search." : "No products yet. Add the first catalogue item."}</td></tr>}</tbody></table></div>
        </section>
        <section className="border border-[#E5E0D6] p-5 sm:p-6"><h2 className="font-serif text-2xl text-[#252525]">{editingId ? "Edit product" : "Add product"}</h2><form onSubmit={saveProduct} className="mt-5 grid gap-3">
          <label className="grid gap-1 text-[10px] text-[#625E58]">Product name<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.currentTarget.value })} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" /></label>
          <label className="grid gap-1 text-[10px] text-[#625E58]">Product code<input required value={draft.code} onChange={(event) => setDraft({ ...draft, code: event.currentTarget.value })} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" /></label>
          <label className="grid gap-1 text-[10px] text-[#625E58]">Category<select required disabled={!categories.length} value={draft.categoryId} onChange={(event) => setDraft({ ...draft, categoryId: event.currentTarget.value })} className="h-10 border-b border-[#D7D0C4] bg-white px-1 text-xs"><option value="">{categories.length ? "Choose category" : "Create a category first"}</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label className="grid gap-1 text-[10px] text-[#625E58]">Description<textarea rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.currentTarget.value })} className="border-b border-[#D7D0C4] px-1 py-2 text-xs" /></label>
          <div className="grid grid-cols-2 gap-3">{(["price", "material", "purity", "weight", "gemstone"] as const).map((field) => <label key={field} className="grid gap-1 text-[10px] capitalize text-[#625E58]">{field}{field === "price" ? <input type="number" min="0" step="0.01" value={draft.price ?? ""} onChange={(event) => setDraft({ ...draft, price: event.currentTarget.value ? Number(event.currentTarget.value) : null })} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" /> : <input value={draft[field]} onChange={(event) => setDraft({ ...draft, [field]: event.currentTarget.value })} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" />}</label>)}
            <label className="grid gap-1 text-[10px] text-[#625E58]">Discount price<input type="number" min="0" step="0.01" value={draft.discountPrice ?? ""} onChange={(event) => setDraft({ ...draft, discountPrice: event.currentTarget.value ? Number(event.currentTarget.value) : null })} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" /></label>
            <label className="grid gap-1 text-[10px] text-[#625E58]">Stock quantity<input type="number" min="0" step="1" value={draft.stockQuantity} onChange={(event) => setDraft({ ...draft, stockQuantity: Number(event.currentTarget.value) })} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" /></label>
            <label className="col-span-2 grid gap-1 text-[10px] text-[#625E58]">Available sizes (comma separated)<input value={draft.sizes.join(", ")} onChange={(event) => setDraft({ ...draft, sizes: event.currentTarget.value.split(",").map((size) => size.trim()).filter(Boolean) })} className="h-10 border-b border-[#D7D0C4] px-1 text-xs" /></label>
          </div>
          <label className="grid gap-1 text-[10px] text-[#625E58]">Jewellery images<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(event) => setImages(Array.from(event.currentTarget.files ?? []))} className="py-2 text-xs" /><span className="text-[10px] text-[#80796F]">Uploads require server-side Cloudinary configuration. JPEG, PNG, WebP, or AVIF; up to 8 MB each.</span></label>
          {editingId && products.find((item) => item.id === editingId)?.images.length ? <div><p className="mb-2 text-[10px] font-medium text-[#625E58]">Current images</p><div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{products.find((item) => item.id === editingId)?.images.map((image, index) => <figure key={image.id} className="relative"><ProductImage src={image.url} alt={image.altText || `${draft.name} image ${index + 1}`} className="product-thumb overflow-hidden border border-[#E5E0D6]" /><button type="button" disabled={busy} onClick={() => void removeProductImage(products.find((item) => item.id === editingId)!, image.id)} aria-label={`Remove image ${index + 1}`} className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-white/95 text-[#6b3340] shadow disabled:opacity-50"><X size={14} /></button><figcaption className="mt-1 truncate text-[9px] text-[#80796F]">{image.altText || `Image ${index + 1}`}</figcaption></figure>)}</div></div> : null}
          {images.length > 0 && <div><p className="mb-2 text-[10px] font-medium text-[#625E58]">New image preview</p><div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{imagePreviews.map((preview, index) => <figure key={`${images[index].name}-${index}`} className="relative"><ProductImage src={preview} alt={images[index].name} className="product-thumb overflow-hidden border border-[#E5E0D6]" /><figcaption className="mt-1 truncate text-[9px] text-[#80796F]">{images[index].name}</figcaption></figure>)}</div><button type="button" onClick={() => setImages([])} className="mt-2 text-[10px] text-[#6b3340] underline">Clear selected images</button>{editingId && <label className="mt-2 flex items-center gap-2 text-[10px] text-[#494743]"><input type="checkbox" checked={replaceImages} onChange={(event) => setReplaceImages(event.currentTarget.checked)} className="accent-[#101B32]" />Replace current images after the new uploads finish</label>}</div>}
          {uploadProgress !== null && <div className="grid gap-1" role="status" aria-live="polite"><div className="flex justify-between text-[10px] text-[#625E58]"><span>Uploading securely…</span><span>{uploadProgress}%</span></div><progress value={uploadProgress} max={100} className="h-2 w-full accent-[#101B32]"/></div>}
          <div className="grid grid-cols-2 gap-2 text-xs">{([ ["availability", "Available"], ["isPublished", "Published on site"], ["isFeatured", "Featured"], ["isNewArrival", "New arrival"], ["isBestseller", "Bestseller selection"], ["isSample", "Illustrative demo inventory"] ] as const).map(([field, label]) => <label key={field} className="flex items-center gap-2"><input type="checkbox" checked={draft[field]} disabled={field === "isPublished" && draft.isSample && !draft.isPublished} onChange={(event) => setDraft({ ...draft, [field]: event.currentTarget.checked, ...(field === "isSample" && event.currentTarget.checked ? { availability: false, stockQuantity: 0 } : {}) })} className="accent-[#101B32]" />{label}</label>)}</div>
          <button disabled={busy} className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 bg-[#101B32] px-5 text-xs text-white disabled:opacity-60"><Upload size={15} />{busy ? "Saving…" : editingId ? "Save product" : "Create product"}</button>
          {editingId && <button type="button" onClick={resetDraft} className="text-xs text-[#6E6A64] underline">Cancel edit</button>}
        </form></section>
      </div>}
      {["Orders", "Customers", "Gallery", "Sales reports", "Website content"].includes(activeSection) && <AdminOperations section={activeSection} />}
        </section>
      </div>
    </main>
  );
}
