import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Heart,
  Menu,
  Phone,
  Scale,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { SHOP_CONFIG } from "../config";
import type { CatalogueCategory } from "../types";
import type { CategoryOption } from "../types";
import { useCompare } from "../state/CompareContext";

interface HeaderProps {
  categories: CategoryOption[];
  category: CatalogueCategory;
  search: string;
  wishlistCount: number;
  cartCount: number;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onSelectCategory: (value: CatalogueCategory) => void;
}

interface FooterProps {
  categories: CategoryOption[];
  onSelectCategory: (value: CatalogueCategory) => void;
}

export function Announcement() {
  return (
    <div className="bg-[#35151E] px-4 py-1.5 text-center text-[8px] font-medium tracking-[0.1em] text-white sm:text-[10px] sm:tracking-[0.16em]">
      WATTAMWAR JEWELLERS · GOLD · DIAMOND · FINE JEWELLERY
    </div>
  );
}

export function Header({
  categories,
  category,
  search,
  wishlistCount,
  cartCount,
  onSearchChange,
  onSearchSubmit,
  onSelectCategory,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { compareIds } = useCompare();

  function selectCategory(value: CatalogueCategory) {
    onSelectCategory(value);
    setMenuOpen(false);
  }

  function searchField() {
    return (
      <label className="flex h-10 items-center gap-2 border-b border-[#E4D9C5] px-2 text-[#81746B] focus-within:border-[#35151E]">
        <Search size={16} aria-hidden="true" />
        <span className="sr-only">Search jewellery</span>
        <input
          value={search}
          onChange={(event) => onSearchChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onSearchSubmit();
          }}
          placeholder="Search jewellery"
          className="min-w-0 flex-1 bg-transparent text-xs text-[#44352F] outline-none placeholder:text-[#81746B]"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange("")}
          >
            <X size={14} />
          </button>
        )}
      </label>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4D9C5] bg-[#F7F3EB]/95 shadow-[0_2px_12px_rgba(33,20,22,0.05)] backdrop-blur-md">
      <div className="mx-auto grid max-w-[1480px] grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-2 px-4 py-2 sm:grid-cols-[1fr_auto_1fr] sm:px-7 lg:grid-cols-[1fr_minmax(240px,470px)_1fr] lg:px-12">
        <button
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="flex size-10 items-center justify-center text-[#35151E] hover:bg-[#EFE7DA] lg:hidden"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <Link
          to="/"
          aria-label="Wattamwar Jewellers home"
          className="col-start-2 row-start-1 grid min-w-0 justify-items-center place-content-center text-center font-serif text-[15px] leading-[1.1] tracking-[0.02em] text-[#35151E] sm:max-w-none sm:text-[21px] lg:col-start-1 lg:justify-self-start lg:text-left"
        >
          Wattamwar Jewellers
        </Link>
        <div className="hidden lg:block">{searchField()}</div>
        <div className="col-start-3 row-start-1 flex items-center justify-self-end gap-1 sm:gap-3 lg:gap-5">
          <Link to="/cart" aria-label={`Shopping bag, ${cartCount} items`} className="relative grid size-8 place-items-center text-[#35151E] hover:text-[#72575D] sm:size-9"><ShoppingBag size={18} strokeWidth={1.6}/>{cartCount > 0 && <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-[#35151E] text-[9px] text-white">{cartCount}</span>}</Link>
          <Link to="/account" aria-label="Customer account" className="grid size-8 place-items-center text-[#35151E] hover:text-[#4B2B34] sm:size-9">
            <UserRound size={18} strokeWidth={1.6} aria-hidden="true" />
            <span className="sr-only">Account</span>
          </Link>
          <Link
            to="/compare"
            aria-label={`Compare products, ${compareIds.length} selected`}
            className="relative grid size-8 place-items-center text-[#35151E] hover:text-[#72575D] sm:size-9"
          >
            <Scale size={18} strokeWidth={1.6} />
            {compareIds.length > 0 && (
              <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-[#35151E] text-[9px] text-white">
                {compareIds.length}
              </span>
            )}
          </Link>
          <Link
            to="/wishlist"
            aria-label={`My Jewellery Box, ${wishlistCount} saved items`}
            className="relative grid size-8 place-items-center text-[#35151E] hover:text-[#72575D] sm:size-9"
          >
            <Heart size={18} strokeWidth={1.6} />
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-[#35151E] text-[9px] text-white">
                {wishlistCount}
              </span>
            )}
          </Link>
          {SHOP_CONFIG.phone ? (
            <a
              href={`tel:${SHOP_CONFIG.phone.replace(/[^\d+]/g, "")}`}
              className="hidden items-center gap-2 text-[11px] text-[#35151E] sm:flex"
            >
              <Phone size={15} /> {SHOP_CONFIG.phone}
            </a>
          ) : (
            <Link
              to="/contact"
              className="hidden items-center gap-2 text-[11px] text-[#35151E] sm:flex"
            >
              <Phone size={15} /> Contact
            </Link>
          )}
        </div>
      </div>
      <div className="border-y border-[#E4D9C5] bg-[#F7F3EB]">
        <nav
          aria-label="Main navigation"
            className="mx-auto hidden max-w-[1480px] flex-wrap items-center justify-center gap-x-8 gap-y-2 px-6 py-3 lg:flex"
        >
          <Link
            to="/"
            className="shrink-0 text-[10px] tracking-wide text-[#44352F] hover:text-[#C6A46A]"
          >
            Home
          </Link>
          <Link
            to="/catalogue"
            className="shrink-0 text-[10px] tracking-wide text-[#44352F] hover:text-[#C6A46A]"
          >
            Jewellery
          </Link>
          <Link
            to="/match-finder"
            className="shrink-0 text-[10px] tracking-wide text-[#44352F] hover:text-[#C6A46A]"
          >
            Match finder
          </Link>
          <Link
            to="/compare"
            className="shrink-0 text-[10px] tracking-wide text-[#44352F] hover:text-[#C6A46A]"
          >
            Compare
          </Link>
          <details className="group relative">
            <summary className="cursor-pointer list-none text-[10px] tracking-wide text-[#44352F] hover:text-[#C6A46A]">Shop by category <span aria-hidden="true">⌄</span></summary>
            <div className="absolute left-1/2 top-full z-50 mt-3 grid w-64 -translate-x-1/2 grid-cols-2 gap-1 border border-[#E4D9C5] bg-[#F7F3EB] p-3 text-[#35151E] shadow-xl">
              {categories.filter((item) => item.value !== "all").map((item) => (
                <button key={item.value} type="button" aria-current={category === item.value ? "page" : undefined} onClick={() => selectCategory(item.value)} className={`px-3 py-2 text-left text-xs hover:bg-[#F7F3EB] ${category === item.value ? "font-semibold text-[#35151E]" : "text-[#44352F]"}`}>
                  {item.label}
                </button>
              ))}
            </div>
          </details>
          <Link
            to="/about"
            className="shrink-0 text-[10px] tracking-wide text-[#44352F] hover:text-[#C6A46A]"
          >
            Our story
          </Link>
          <Link
            to="/contact"
            className="flex shrink-0 items-center gap-1 text-[10px] tracking-wide text-[#44352F] hover:text-[#C6A46A]"
          >
            Contact <ArrowUpRight size={12} />
          </Link>
        </nav>
      </div>
      <div className="px-4 pb-1 lg:hidden">{searchField()}</div>
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="absolute left-0 right-0 top-full max-h-[75vh] overflow-auto border-b border-[#E4D9C5] bg-[#F7F3EB] px-5 py-3 shadow-lg lg:hidden"
        >
          <div className="grid grid-cols-2 gap-x-5 border-b border-[#E4D9C5] pb-2">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm text-[#35151E]"
            >
              Home
            </Link>
            <Link
              to="/catalogue"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm text-[#35151E]"
            >
              All jewellery
            </Link>
            <Link
              to="/about"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm text-[#35151E]"
            >
              Our story
            </Link>
            <Link
              to="/contact"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm text-[#35151E]"
            >
              Contact us
            </Link>
            <Link
              to="/match-finder"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm text-[#35151E]"
            >
              Jewellery match finder
            </Link>
            <Link
              to="/compare"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm text-[#35151E]"
            >
              Compare jewellery
            </Link>
            <Link
              to="/contact?section=appointment"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm text-[#35151E]"
            >
              Book a showroom visit
            </Link>
            <Link
              to="/contact?section=custom-design"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm text-[#35151E]"
            >
              Custom jewellery studio
            </Link>
          </div>
          <details className="border-b border-[#EFE7DA] py-3">
            <summary className="cursor-pointer text-sm font-medium text-[#35151E]">Shop by category</summary>
            <div className="mt-2 grid grid-cols-2 gap-1">
              {categories.filter((item) => item.value !== "all").map((item) => (
                <button key={item.value} type="button" onClick={() => selectCategory(item.value)} className={`px-2 py-2 text-left text-xs ${category === item.value ? "font-semibold text-[#35151E]" : "text-[#44352F]"}`}>
                  {item.label}
                </button>
              ))}
            </div>
          </details>
        </nav>
      )}
    </header>
  );
}

export function Footer({ categories, onSelectCategory }: FooterProps) {
  const navigate = useNavigate();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const footerLogoClicks = useRef<{
    count: number;
    firstClickAt: number;
    timer: ReturnType<typeof setTimeout> | null;
  }>({ count: 0, firstClickAt: 0, timer: null });

  useEffect(() => () => {
    if (footerLogoClicks.current.timer) clearTimeout(footerLogoClicks.current.timer);
  }, []);

  function handleFooterLogoClick() {
    const state = footerLogoClicks.current;
    const now = Date.now();
    if (state.timer) clearTimeout(state.timer);

    if (!state.count || now - state.firstClickAt > 3000) {
      state.count = 1;
      state.firstClickAt = now;
    } else {
      state.count += 1;
    }

    if (state.count >= 5 && now - state.firstClickAt <= 3000) {
      state.count = 0;
      state.firstClickAt = 0;
      state.timer = null;
      navigate("/admin");
      return;
    }

    state.timer = setTimeout(() => {
      state.count = 0;
      state.firstClickAt = 0;
      state.timer = null;
    }, 3000);
  }

  function chooseFooterCategory(value: CatalogueCategory) {
    onSelectCategory(value);
    navigate("/catalogue");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="mt-10 bg-[#35151E] text-white sm:mt-12">
      <div className="mx-auto grid max-w-[1480px] gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.15fr_1.2fr] lg:px-12">
        <div>
          <Link to="/" aria-label={`${SHOP_CONFIG.name} home`} className="inline-flex items-center font-serif text-2xl tracking-wide text-[#C6A46A]">
            {SHOP_CONFIG.name}
          </Link>
          <p className="mt-4 max-w-56 text-sm leading-6 text-white/60">
            A considered collection, with a personal showroom conversation
            always close by.
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm text-white/70">
          <h2 className="mb-1 text-[10px] font-semibold tracking-[0.18em] text-[#C6A46A]">
            EXPLORE
          </h2>
          {categories.filter((item) => !["all", "gold", "diamond"].includes(item.value)).slice(0, 8).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => chooseFooterCategory(item.value)}
              className="w-fit text-left hover:text-white"
            >
              {item.label}
            </button>
          ))}
          <Link to="/wishlist" className="hover:text-white">
            My Jewellery Box
          </Link>
          <Link to="/compare" className="hover:text-white">
            Compare jewellery
          </Link>
          <Link to="/match-finder" className="hover:text-white">
            Jewellery Match Finder
          </Link>
          <Link to="/contact?section=appointment" className="hover:text-white">
            Book a showroom visit
          </Link>
          <Link
            to="/contact?section=custom-design"
            className="hover:text-white"
          >
            Custom jewellery studio
          </Link>
          <Link to="/about" className="hover:text-white">
            About Wattamwar Jewellers
          </Link>
        </div>
        <div className="flex flex-col gap-3 text-sm text-white/70">
          <h2 className="mb-1 text-[10px] font-semibold tracking-[0.18em] text-[#C6A46A]">
            CONTACT THE SHOWROOM
          </h2>
          {SHOP_CONFIG.contactPersons.map((person) => <a key={person.name} href={`tel:${person.phone.replace(/[^\d+]/g, "")}`} className="hover:text-white">{person.name} · {person.phone}</a>)}
          {SHOP_CONFIG.address && <p>{SHOP_CONFIG.address}</p>}
          {SHOP_CONFIG.openingHours && <p>{SHOP_CONFIG.openingHours}</p>}
          <div className="flex gap-4 pt-1 text-[11px]">
            {SHOP_CONFIG.instagramUrl && (
              <a
                href={SHOP_CONFIG.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                Instagram
              </a>
            )}
            {SHOP_CONFIG.facebookUrl && (
              <a
                href={SHOP_CONFIG.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                Facebook
              </a>
            )}
          </div>
        </div>
        <div>
          <h2 className="mb-3 text-[10px] font-semibold tracking-[0.18em] text-[#C6A46A]">
            DIRECT ENQUIRIES
          </h2>
          <p className="max-w-sm text-sm leading-6 text-white/60">
            Ask the showroom about a piece, its current specifications, or
            arranging a visit.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {SHOP_CONFIG.phone ? (
              <a
                href={`tel:${SHOP_CONFIG.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex min-h-11 items-center gap-2 border border-white/20 px-4 text-xs hover:border-white/60"
              >
                <Phone size={15} />
                Call now
              </a>
            ) : (
              <Link
                to="/contact"
                className="inline-flex min-h-11 items-center gap-2 border border-white/20 px-4 text-xs hover:border-white/60"
              >
                <Phone size={15} />
                Call the showroom
              </Link>
            )}
            {SHOP_CONFIG.whatsapp ? <a href={`https://wa.me/${SHOP_CONFIG.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 bg-[#C6A46A] px-4 text-xs text-[#35151E] hover:bg-[#F7F3EB]">WhatsApp enquiry <ArrowUpRight size={15} /></a> : <Link to="/contact" className="inline-flex min-h-11 items-center gap-2 bg-[#C6A46A] px-4 text-xs text-[#35151E] hover:bg-[#F7F3EB]">Send an enquiry <ArrowUpRight size={15} /></Link>}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-6 py-4 text-[10px] text-white/45">
        <span>
          © {new Date().getFullYear()} {SHOP_CONFIG.name} · {SHOP_CONFIG.businessName}. Catalogue and
          enquiries only.
        </span>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="hover:text-white"
          >
            Privacy notice
          </button>
      </div>
      <button
        type="button"
        onClick={handleFooterLogoClick}
        aria-label="Wattamwar Jewellers logo"
        className="mx-auto mb-4 mt-1 block rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A]"
      >
        <span className="px-2 py-3 font-serif text-sm tracking-[0.12em] text-[#C6A46A] transition-colors hover:text-white">
          Wattamwar Jewellers
        </span>
      </button>
      {privacyOpen && (
        <div
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPrivacyOpen(false);
          }}
          className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-5"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-title"
            className="relative max-w-lg bg-[#F7F3EB] p-7 text-[#44352F] shadow-2xl sm:p-10"
          >
            <button
              type="button"
              onClick={() => setPrivacyOpen(false)}
              aria-label="Close privacy policy"
              className="absolute right-4 top-4 grid size-9 place-items-center text-lg text-[#44352F]"
            >
              ×
            </button>
            <p className="text-[9px] font-semibold tracking-[0.16em] text-[#C6A46A]">
              THE FINE PRINT
            </p>
            <h2 id="privacy-title" className="mt-3 font-serif text-3xl">
              Privacy notice
            </h2>
            <p className="mt-4 text-xs leading-6 text-[#81746B]">
              Account, order, newsletter, appointment, and enquiry details you
              submit are sent to the store services that handle those requests.
              Choosing WhatsApp opens WhatsApp and shares the message you send
              there. This notice is not a complete business privacy policy.
              The showroom still needs to provide its data contact, retention,
              and customer rights information before launch.
            </p>
            <button
              type="button"
              onClick={() => setPrivacyOpen(false)}
              className="mt-6 min-h-11 bg-[#35151E] px-5 text-xs text-white"
            >
              Understood
            </button>
          </section>
        </div>
      )}
    </footer>
  );
}
