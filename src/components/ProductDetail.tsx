import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Heart,
  Phone,
  Scale,
} from "lucide-react";
import { SHOP_CONFIG } from "../config";
import { formatPrice } from "../utils/formatPrice";
import type { Product } from "../types";
import { EnquiryForm } from "./EnquiryForm";
import { ProductImage } from "./ProductImage";
import { useCompare } from "../state/CompareContext";

interface ProductDetailProps {
  products: Product[];
  loading: boolean;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onRecentlyViewed: (productId: string) => void;
  onAddToCart: (product: Product, size: string) => void;
}

function productPageUrl(product: Product): string {
  return `${window.location.origin}/product/${product.id}`;
}

export function ProductDetail({
  products,
  loading,
  wishlistIds,
  onToggleWishlist,
  onRecentlyViewed,
  onAddToCart,
}: ProductDetailProps) {
  const { id } = useParams<{ id: string }>();
  const product = products.find((item) => item.id === id);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const gallery = product?.gallery?.length
    ? product.gallery
    : product?.image
      ? [product.image]
      : [];
  const { compareIds, canAddMore, toggleCompare } = useCompare();

  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} | ${SHOP_CONFIG.name}`;
    onRecentlyViewed(product.id);
    return () => {
      document.title = `${SHOP_CONFIG.name} | Fine Jewellery`;
    };
  }, [product, onRecentlyViewed]);

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-serif text-3xl">
          {loading ? "Loading this piece…" : "This piece isn’t in the current catalogue."}
        </p>
        <Link
          to="/catalogue"
          className="mt-5 inline-block text-sm text-[#101B32] underline underline-offset-4"
        >
          Back to the collection
        </Link>
      </main>
    );
  }

  const message = `Hello, I'm interested in ${product.name} (code ${product.code}). Could you share current details? ${productPageUrl(product)}`;
  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  return (
    <main className="mx-auto max-w-[1280px] px-4 pb-12 pt-5 sm:px-7 sm:pb-14 lg:px-12 lg:pt-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-7 flex items-center gap-2 text-[10px] text-[#80796F]"
      >
        <Link to="/catalogue" className="hover:text-[#101B32]">
          Jewellery
        </Link>
        <ChevronRight size={13} />
        <span>{product.category}</span>
        <ChevronRight size={13} />
        <span className="text-[#252525]">{product.name}</span>
      </nav>
      <Link
        to="/catalogue"
        className="mb-6 inline-flex items-center gap-2 text-xs text-[#101B32] lg:hidden"
      >
        <ArrowLeft size={15} /> Back to the collection
      </Link>
      <div className="grid gap-9 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <section aria-label={`${product.name} image gallery`}>
          <button type="button" className="product-detail-image group relative block w-full overflow-hidden bg-[#F1EBDD]" aria-label="View product image larger" onClick={(event) => event.currentTarget.classList.toggle("zoomed")}>
            <ProductImage
              src={gallery[activeImage]}
              alt={`${product.name}, view ${activeImage + 1}`}
              className="size-full"
            />
            <span className="absolute bottom-3 right-3 bg-black/60 px-2 py-1 text-[9px] text-white opacity-0 transition-opacity group-hover:opacity-100">Click to zoom</span>
          </button>
          {gallery.length > 1 && <div className="mt-3 grid grid-cols-4 gap-3">
            {gallery.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                aria-label={`Show image ${index + 1}`}
                aria-pressed={activeImage === index}
                onClick={() => setActiveImage(index)}
                className={`product-thumb overflow-hidden border ${activeImage === index ? "border-[#101B32]" : "border-transparent"}`}
              >
                <ProductImage
                  src={image}
                  alt=""
                  className="size-full"
                  imageClassName="size-full object-cover"
                />
              </button>
            ))}
          </div>}
        </section>
        <section className="lg:sticky lg:top-40 lg:self-start">
          <p className="mb-3 text-[10px] font-semibold tracking-[0.16em] text-[#9F804B]">
            {product.category.toUpperCase()} · SOUL SHINE JEWELS LLP
          </p>
          <div className="flex items-start justify-between gap-4">
            <h1 className="min-w-0 font-serif text-3xl leading-tight text-[#252525] sm:text-[44px]">
              {product.name}
            </h1>
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={
                isWishlisted
                  ? `Remove ${product.name} from wishlist`
                  : `Add ${product.name} to wishlist`
              }
              aria-pressed={isWishlisted}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-[#E5E0D6] text-[#101B32]"
            >
              <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
            </button>
          </div>
          <p className="mt-3 text-sm text-[#77717a]">{product.material || "Material details available from the showroom"}</p>
          <p className="mt-2 text-xs text-[#756c78]">{product.availability === false ? "Currently unavailable. Contact the showroom to ask about its status." : "Available to enquire"}</p>
          {product.isSample && <p className="mt-2 inline-block border border-[#C5A46D] bg-[#F1EBDD] px-2 py-1 text-[10px] text-[#765d32]">Illustrative sample · not available to order</p>}
          <p className="mt-3 text-[10px] text-[#80796F]">
            Product code: {product.code}
          </p>
          <p className="mt-5 flex items-center gap-2 text-lg font-medium text-[#252525]">
            {product.price === undefined
              ? product.isSample && product.price !== undefined ? `Demo price · ${formatPrice(product.price, product.currency)}` : "Price on enquiry"
              : formatPrice(product.discountPrice ?? product.price, product.currency)}
          </p>
          <p className="mt-5 max-w-xl text-sm leading-7 text-[#69636d]">
            {product.description || "Contact the showroom for more details about this piece."}
          </p>
          <dl className="mt-7 grid grid-cols-2 gap-x-6 border-y border-[#E5E0D6] py-5">
            <div className="border-b border-[#E5E0D6] py-3">
              <dt className="text-[10px] text-[#80796F]">Material</dt>
              <dd className="mt-1 text-xs text-[#252525]">
                {product.material || "Please enquire"}
              </dd>
            </div>
            <div className="border-b border-[#E5E0D6] py-3">
              <dt className="text-[10px] text-[#80796F]">Approx. weight</dt>
              <dd className="mt-1 text-xs text-[#252525]">{product.weight || "Please enquire"}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[10px] text-[#80796F]">Purity</dt>
              <dd className="mt-1 text-xs text-[#252525]">{product.purity || "Please enquire"}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[10px] text-[#80796F]">Gemstone</dt>
              <dd className="mt-1 text-xs text-[#252525]">
                {product.gemstone || "Please enquire"}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-[10px] leading-5 text-[#918a95]">
            Please confirm current specifications and availability with the
            showroom.
          </p>
          {!product.isSample && (product.stockQuantity ?? 0) > 0 && product.price !== undefined && <div className="mt-5 flex flex-wrap items-end gap-3">{(product.sizes?.length ?? 0) > 0 && <label className="grid gap-1 text-[10px] text-[#625E58]">Size<select value={selectedSize} onChange={(e) => setSelectedSize(e.currentTarget.value)} className="h-11 min-w-32 border border-[#D7D0C4] bg-white px-3 text-xs"><option value="">Choose size</option>{product.sizes?.map((size) => <option key={size}>{size}</option>)}</select></label>}<button type="button" disabled={product.availability === false || ((product.sizes?.length ?? 0) > 0 && !selectedSize)} onClick={() => onAddToCart(product, selectedSize)} className="min-h-11 bg-[#101B32] px-6 text-xs text-white disabled:opacity-50">Add to bag</button><span className="text-[10px] text-[#6E6A64]">{product.stockQuantity} available</span></div>}
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            disabled={!isCompared && !canAddMore}
            aria-pressed={isCompared}
            className="mt-4 inline-flex min-h-9 items-center gap-2 text-[11px] text-[#101B32] underline decoration-[#C5A46D] underline-offset-4 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Scale size={15} />
            {isCompared ? "Remove from comparison" : "Add to comparison"}
          </button>
          <div className="mt-7 flex flex-wrap gap-3">
            {SHOP_CONFIG.phone ? (
              <a
                href={`tel:${SHOP_CONFIG.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#101B32] px-6 text-xs font-medium text-white hover:bg-[#34435B]"
              >
                <Phone size={16} /> Call now
              </a>
            ) : (
              <Link
                to="/contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#101B32] px-6 text-xs font-medium text-white hover:bg-[#34435B]"
              >
                <Phone size={16} /> Call now
              </Link>
            )}
            {SHOP_CONFIG.whatsapp ? (
              <a
                href={`https://wa.me/${SHOP_CONFIG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#C5A46D] px-5 text-xs font-medium text-[#101B32] hover:bg-[#F1EBDD]"
              >
                WhatsApp enquiry <ArrowUpRight size={15} />
              </a>
            ) : (
              <Link
                to="/contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#C5A46D] px-5 text-xs font-medium text-[#101B32] hover:bg-[#F1EBDD]"
              >
                WhatsApp enquiry <ArrowUpRight size={15} />
              </Link>
            )}
          </div>
          <Link
            to="/catalogue"
            className="mt-7 inline-flex items-center gap-2 text-xs text-[#101B32] underline decoration-[#C5A46D] underline-offset-4"
          >
            Continue browsing <ArrowRight size={14} />
          </Link>
        </section>
      </div>
      {products.filter((item) => item.id !== product.id && item.category === product.category).length > 0 && <section className="mt-14 border-t border-[#E5E0D6] pt-9"><p className="text-[9px] font-semibold tracking-[.18em] text-[#9F804B]">CONTINUE EXPLORING</p><h2 className="mt-2 font-serif text-3xl text-[#252525]">Related pieces</h2><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{products.filter((item) => item.id !== product.id && item.category === product.category).slice(0, 4).map((item) => <Link key={item.id} to={`/product/${item.id}`} className="border border-[#E5E0D6] p-2"><ProductImage src={item.image} alt={item.name} className="aspect-square bg-[#FAF8F3]" imageClassName="size-full object-contain"/><span className="mt-2 block text-xs">{item.name}</span><span className="mt-1 block text-[10px] text-[#6E6A64]">{item.isSample || item.price === undefined ? "Price on enquiry" : formatPrice(item.discountPrice ?? item.price, item.currency)}</span></Link>)}</div></section>}
      <EnquiryForm products={products} product={product} />
    </main>
  );
}
