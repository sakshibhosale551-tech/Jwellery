import { useState } from "react";
import type { ChangeEvent, MouseEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownUp,
  ArrowRight,
  Check,
  Heart,
  Scale,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PRICE_RANGES } from "../config";
import type { CategoryOption } from "../types";
import { ProductImage } from "./ProductImage";
import { formatPrice } from "../utils/formatPrice";
import type { CatalogueCategory, PriceRange, Product } from "../types";
import { useCompare } from "../state/CompareContext";

type SortMode = "featured" | "price-asc" | "price-desc" | "name";

interface FilterPanelProps {
  categories: CategoryOption[];
  category: CatalogueCategory;
  setCategory: (category: CatalogueCategory) => void;
  priceRange: PriceRange;
  setPriceRange: (range: PriceRange) => void;
  radioGroupName: string;
  close?: () => void;
}

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
}

interface CatalogueProps {
  categories: CategoryOption[];
  products: Product[];
  category: CatalogueCategory;
  setCategory: (category: CatalogueCategory) => void;
  priceRange: PriceRange;
  setPriceRange: (range: PriceRange) => void;
  sort: SortMode;
  setSort: (sort: SortMode) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
}

interface ProductGridProps {
  products: Product[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
}

function FilterPanel({
  categories,
  category,
  setCategory,
  priceRange,
  setPriceRange,
  radioGroupName,
  close,
}: FilterPanelProps) {
  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl text-[#44352F]">Refine selection</h2>
        {close && (
          <button
            type="button"
            onClick={close}
            aria-label="Close filters"
            className="grid size-9 place-items-center text-[#44352F]"
          >
            <X size={18} />
          </button>
        )}
      </div>
      <section aria-labelledby={`${radioGroupName}-category`}>
        <h3
          id={`${radioGroupName}-category`}
          className="mb-3 text-[10px] font-semibold tracking-[0.14em] text-[#81746B]"
        >
          CATEGORY
        </h3>
        <div className="flex flex-col gap-1">
          {categories.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setCategory(item.value);
                close?.();
              }}
              className={`flex items-center justify-between px-2 py-2.5 text-left text-xs transition-colors ${category === item.value ? "bg-[#EFE7DA] font-medium text-[#35151E]" : "text-[#44352F] hover:bg-[#F7F3EB]"}`}
            >
              {item.label}
              {category === item.value && (
                <Check size={14} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </section>
      <fieldset>
        <legend className="mb-3 text-[10px] font-semibold tracking-[0.14em] text-[#81746B]">
          PRICE RANGE
        </legend>
        <div className="space-y-1">
          {PRICE_RANGES.map((range) => (
            <label
              key={range.label}
              className="flex min-h-10 cursor-pointer items-center gap-3 px-2 text-xs text-[#44352F] hover:bg-[#F7F3EB]"
            >
              <input
                type="radio"
                name={radioGroupName}
                checked={priceRange.label === range.label}
                onChange={() => setPriceRange(range)}
                className="size-3.5 accent-[#35151E]"
              />
              {range.label}
            </label>
          ))}
        </div>
        <p className="mt-3 text-[10px] leading-5 text-[#81746B]">
          Please confirm current pricing with the showroom.
        </p>
      </fieldset>
    </div>
  );
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
}: ProductCardProps) {
  const { compareIds, canAddMore, toggleCompare } = useCompare();
  const isCompared = compareIds.includes(product.id);

  return (
    <article className="group min-w-0 overflow-hidden border border-[#E4D9C5] bg-[#F7F3EB] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(33,20,22,0.08)]">
      <div className="product-image relative aspect-[4/5] overflow-hidden bg-[#EFE7DA]">
        <Link
          to={`/product/${product.id}`}
          aria-label={`View details for ${product.name}`}
          className="block w-full"
        >
          <ProductImage
            src={product.image}
            alt={`${product.name}${product.isSample ? ", representative demo photo" : product.material ? `, ${product.material}` : ""}`}
            className="size-full"
            imageClassName="size-full object-contain p-1 transition-transform duration-700 group-hover:scale-[1.03] sm:p-2"
          />
          <span className="absolute bottom-0 left-0 right-0 flex translate-y-full items-center justify-between bg-[#35151E]/95 px-4 py-3 text-[11px] text-white transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0">
            View details <ArrowRight size={15} />
          </span>
        </Link>
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-[#F7F3EB]/95 text-[#35151E] shadow-sm hover:bg-[#F7F3EB]"
        >
          <Heart
            size={17}
            fill={isWishlisted ? "currentColor" : "none"}
            strokeWidth={1.7}
          />
        </button>
        <button
          type="button"
          onClick={() => toggleCompare(product.id)}
          aria-label={`${isCompared ? "Remove from" : "Add to"} comparison: ${product.name}`}
          aria-pressed={isCompared}
          disabled={!isCompared && !canAddMore}
          className="absolute left-3 top-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#F7F3EB]/95 px-2.5 text-[9px] text-[#35151E] shadow-sm hover:bg-[#F7F3EB] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Scale size={14} /> Compare
        </button>
        {product.availability === false && (
          <span className="absolute bottom-3 left-3 bg-[#F7F3EB]/95 px-2.5 py-1.5 text-[9px] text-[#81746B]">
            Currently unavailable
          </span>
        )}
        {product.isSample && <span className="absolute left-3 top-14 border border-[#C6A46A] bg-[#F7F3EB]/95 px-2.5 py-1.5 text-[9px] text-[#81746B]">Demo inventory</span>}
      </div>
      <div className="flex flex-col p-3 sm:p-4">
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          <Link
            to={`/product/${product.id}`}
            className="font-serif text-[16px] leading-5 text-[#44352F] hover:text-[#35151E]"
          >
            {product.name}
          </Link>
          <span className="border border-[#E4D9C5] bg-[#EFE7DA] px-2 py-1 text-[9px] leading-none text-[#81746B]">
            {product.category}
          </span>
        </div>
        {product.material && <p className="mt-2 text-[10px] leading-4 text-[#81746B]">{product.material}</p>}
        <p className="mt-1 text-[9px] text-[#81746B]">Code {product.code}</p>
        <div className="mt-2 flex items-center gap-2">
          {product.price === undefined ? (
            <span className="text-xs font-medium text-[#35151E]">Price on enquiry</span>
          ) : (
            <>
              <span className="text-xs font-semibold text-[#35151E]">
                {product.isSample ? `Demo · ${formatPrice(product.price, product.currency)}` : formatPrice(product.price, product.currency)}
              </span>
            </>
          )}
        </div>
        <Link
          to={`/product/${product.id}`}
          className="mt-3 inline-flex items-center gap-1.5 self-start text-[10px] font-medium text-[#35151E] underline decoration-[#C6A46A] underline-offset-4 hover:text-[#4B2B34]"
        >
          View details <ArrowRight size={13} />
        </Link>
      </div>
    </article>
  );
}

export function ProductGrid({
  products,
  wishlistIds,
  onToggleWishlist,
}: ProductGridProps) {
  if (!products.length) {
    return (
      <div className="border-y border-[#E4D9C5] py-20 text-center">
        <p className="font-serif text-2xl text-[#44352F]">
          No pieces in this selection
        </p>
        <p className="mt-2 text-xs text-[#81746B]">
          Try a different category or price range.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <div key={product.id} className="min-w-0">
          <ProductCard
            product={product}
            isWishlisted={wishlistIds.includes(product.id)}
            onToggleWishlist={onToggleWishlist}
          />
        </div>
      ))}
    </div>
  );
}

export function Catalogue({
  categories,
  products,
  category,
  setCategory,
  priceRange,
  setPriceRange,
  sort,
  setSort,
  wishlistIds,
  onToggleWishlist,
}: CatalogueProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { compareIds } = useCompare();
  const changeSort = (event: ChangeEvent<HTMLSelectElement>) =>
    setSort(event.currentTarget.value as SortMode);
  const closeFromBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) setMobileFiltersOpen(false);
  };

  return (
    <section
      id="catalogue"
      className="mx-auto max-w-[1480px] scroll-mt-32 px-4 pb-12 pt-6 sm:px-7 sm:pb-14 sm:pt-8 lg:px-12 lg:pt-10"
    >
      <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#E4D9C5] pb-6 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-[10px] font-semibold tracking-[0.16em] text-[#C6A46A]">
            WATTAMWAR JEWELLERS · COLLECTION
          </p>
          <h1 className="font-serif text-4xl leading-tight text-[#44352F] sm:text-[42px]">
            Jewellery to keep close
          </h1>
          <p className="mt-2 max-w-xl text-xs leading-5 text-[#81746B]">
            Explore gold, diamond and occasion jewellery. Ask the showroom
            to confirm current details and availability.
          </p>
        </div>
        <div className="flex items-center justify-between gap-3 md:justify-end">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex h-10 items-center gap-2 border border-[#E4D9C5] px-3 text-xs text-[#35151E] md:hidden"
          >
            <SlidersHorizontal size={15} /> Filters
          </button>
          <label className="flex h-10 items-center gap-2 border border-[#E4D9C5] px-3 text-xs text-[#44352F]">
            <ArrowDownUp size={14} aria-hidden="true" />
            <span className="sr-only">Sort jewellery</span>
            <select
              value={sort}
              onChange={changeSort}
              className="max-w-40 bg-transparent outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>
      </div>
      <div className="flex gap-8 xl:gap-12">
        <aside
          className="hidden w-[220px] shrink-0 border-r border-[#E4D9C5] pr-6 md:block lg:w-[245px]"
          aria-label="Product filters"
        >
          <FilterPanel
            categories={categories}
            category={category}
            setCategory={setCategory}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            radioGroupName="desktop-price-range"
          />
        </aside>
        <div className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-[#81746B]" aria-live="polite">
              {products.length} {products.length === 1 ? "piece" : "pieces"}
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Featured", value: "featured" },
                { label: "New arrivals", value: "new" },
                { label: "Bestsellers", value: "bestseller" },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCategory(item.value as CatalogueCategory)}
                  aria-pressed={category === item.value}
                  className={`rounded-full px-3 py-1.5 text-[10px] transition-colors ${category === item.value ? "bg-[#35151E] text-white" : "bg-[#F7F3EB] text-[#44352F] hover:bg-[#E4D9C5]"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <Link
              to="/compare"
              className="inline-flex items-center gap-1 text-[10px] font-medium text-[#35151E] underline decoration-[#C6A46A] underline-offset-4"
            >
              Compare ({compareIds.length}/3) <ArrowRight size={13} />
            </Link>
          </div>
          <ProductGrid
            products={products}
            wishlistIds={wishlistIds}
            onToggleWishlist={onToggleWishlist}
          />
        </div>
      </div>
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/35 md:hidden"
          role="presentation"
          onMouseDown={closeFromBackdrop}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            className="h-full w-[min(88vw,360px)] overflow-y-auto bg-[#F7F3EB] p-5 shadow-xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <FilterPanel
              categories={categories}
              category={category}
              setCategory={setCategory}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              radioGroupName="mobile-price-range"
              close={() => setMobileFiltersOpen(false)}
            />
          </aside>
        </div>
      )}
    </section>
  );
}
