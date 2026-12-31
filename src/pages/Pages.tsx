import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Catalogue, ProductCard, ProductGrid } from "../components/Catalogue";
import { ProductImage } from "../components/ProductImage";
import { EnquiryForm } from "../components/EnquiryForm";
import { formatPrice } from "../utils/formatPrice";
import { PRICE_RANGES } from "../config";
import { apiRequest } from "../data/mongodb-api";
import { SHOP_CONFIG } from "../config";
import type { CatalogueCategory, PriceRange, Product } from "../types";
import type { ProductCategory } from "../types";
import type { CategoryOption } from "../types";
import { useCompare } from "../state/CompareContext";

type SortMode = "featured" | "price-asc" | "price-desc" | "name";

interface SharedProductProps {
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
}

interface HomePageProps extends SharedProductProps {
  categories: CategoryOption[];
  catalogueLoading: boolean;
  catalogueError: string | null;
  products: Product[];
  recentlyViewed: Product[];
  content?: { announcement?: string; heroEyebrow?: string; heroTitle?: string; heroDescription?: string; newsletterTitle?: string; newsletterDescription?: string };
}

interface CataloguePageProps extends SharedProductProps {
  categories: CategoryOption[];
  products: Product[];
  catalogueLoading: boolean;
  catalogueError: string | null;
  category: CatalogueCategory;
  priceRange: PriceRange;
  search: string;
  sort: SortMode;
  onCategoryChange: (category: CatalogueCategory) => void;
  onPriceRangeChange: (range: PriceRange) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: SortMode) => void;
  onReset: () => void;
}

interface ProductSectionProps extends SharedProductProps {
  eyebrow: string;
  title: string;
  products: Product[];
  link: string;
  muted?: boolean;
}

type OccasionSlug =
  "wedding" | "engagement" | "festival" | "daily-wear" | "gifting";

function ImageCategoryCard({
  to,
  src,
  alt,
  title,
  aspectClass = "aspect-[0.88]",
  imageFitClass = "object-contain object-center p-3 sm:p-5",
}: {
  to: string;
  src: string;
  alt: string;
  title: string;
  aspectClass?: string;
  imageFitClass?: string;
}) {
  return (
    <Link
      to={to}
      className={`group relative ${aspectClass} overflow-hidden border border-[#E4D9C5] bg-[#EFE7DA]`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`size-full ${imageFitClass} transition-transform duration-500 group-hover:scale-[1.03]`}
      />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-4 pb-4 pt-12 font-serif text-lg text-white">
        {title}
        <ArrowUpRight size={15} className="ml-2 inline" />
      </span>
    </Link>
  );
}

const OCCASIONS: {
  slug: OccasionSlug;
  title: string;
  description: string;
  categories: ProductCategory[];
}[] = [
  {
    slug: "wedding",
    title: "Wedding",
    description: "Bridal and occasion categories",
    categories: ["Bridal", "Bangles", "Mangalsutras"],
  },
  {
    slug: "engagement",
    title: "Engagement",
    description: "Rings and diamond pieces",
    categories: ["Rings", "Pendants", "Necklaces"],
  },
  {
    slug: "festival",
    title: "Festival",
    description: "Gold and celebration styles",
    categories: ["Bangles", "Earrings", "Mangalsutras", "Bridal"],
  },
  {
    slug: "daily-wear",
    title: "Daily Wear",
    description: "Pendants, chains and easy-to-layer pieces",
    categories: ["Pendants", "Necklaces", "Bracelets", "Earrings"],
  },
  {
    slug: "gifting",
    title: "Gifting",
    description: "A small edit of keepsake styles",
    categories: ["Pendants", "Earrings", "Rings", "Bracelets"],
  },
];

export function HomePage({
  categories,
  catalogueLoading,
  catalogueError,
  products,
  wishlistIds,
  onToggleWishlist,
  recentlyViewed,
  content,
}: HomePageProps) {
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);
  const [heroVideoReady, setHeroVideoReady] = useState(false);
  const [heroReducedMotion, setHeroReducedMotion] = useState(false);
  const [uploadedGallery, setUploadedGallery] = useState<Array<{ _id: string; url: string; altText: string; caption?: string }>>([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncReducedMotion = () => setHeroReducedMotion(reducedMotion.matches);
    syncReducedMotion();
    reducedMotion.addEventListener("change", syncReducedMotion);
    return () => {
      reducedMotion.removeEventListener("change", syncReducedMotion);
    };
  }, []);
  useEffect(() => { let active = true; void apiRequest<{ items: Array<{ _id: string; url: string; altText: string; caption?: string }> }>("/gallery").then((result) => { if (active) setUploadedGallery(result.items); }).catch(() => {}); return () => { active = false; }; }, []);
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const arrivals = products.filter((product) => product.newArrival).slice(0, 4);
  const popular = products.filter((product) => product.bestseller).slice(0, 4);
  const localGalleryItems = [
    {
      src: "/wattamwar-gold-name-pendant.jpg",
      alt: "Gold name pendant photographed on a dark wood surface",
      caption: "Gold name pendant",
      imageClass: "bg-[#EFE7DA]",
    },
    {
      src: "/wattamwar-enamel-name-pendant.jpg",
      alt: "Gold name pendant with colorful enamel detail on a wood surface",
      caption: "Enamel detail name pendant",
      imageClass: "bg-[#EFE7DA]",
    },
    {
      src: "/wattamwar-diamond-cluster-ring.jpg",
      alt: "Gold ring with a clustered diamond setting",
      caption: "Diamond cluster gold ring",
      imageClass: "bg-[#EFE7DA]",
    },
    {
      src: "/wattamwar-twin-diamond-band.jpg",
      alt: "Pair of gold bands set with diamonds",
      caption: "Twin diamond band ring",
      imageClass: "bg-[#EFE7DA]",
    },
    {
      src: "/wattamwar-statement-diamond-ring.jpg",
      alt: "Gold statement ring with a central diamond cluster",
      caption: "Statement diamond ring",
      imageClass: "bg-[#EFE7DA]",
    },
    {
      src: "/wattamwar-diamond-set-gold-band.jpg",
      alt: "Gold band ring with diamonds set around the band",
      caption: "Diamond-set gold band",
      imageClass: "bg-[#EFE7DA]",
    },
    {
      src: "/wattamwar-diamond-bangle-01.jpg",
      alt: "Gold and diamond bangle with a dark textured band",
      caption: "Diamond-accented gold bangle",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-diamond-bangle-02.jpg",
      alt: "Gold bangle with a central diamond panel and dark textured band",
      caption: "Gold bangle with diamond panel",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-diamond-bangle-03.jpg",
      alt: "Gold bangle with diamond-set panels and a dark textured band",
      caption: "Diamond-panel gold bangle",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-diamond-bangle-04.jpg",
      alt: "Gold bangle with decorative diamond panels and a dark textured band",
      caption: "Decorative diamond gold bangle",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-diamond-bangle-05.jpg",
      alt: "Gold bangle with a sunburst detail and diamond panels",
      caption: "Sunburst diamond bangle",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-pearl-ruby-necklace-set.jpg",
      alt: "Pearl necklace and matching gold earrings with ruby accents",
      caption: "Pearl and ruby necklace set",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-gold-floral-pendant-set.jpg",
      alt: "Gold floral pendant and matching earrings with pearl drops",
      caption: "Gold floral pendant set",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-diamond-accent-pendant-set.jpg",
      alt: "Gold pendant and matching earrings with diamond accents",
      caption: "Diamond-accented pendant set",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-openwork-pendant-set.jpg",
      alt: "Openwork gold pendant and matching earrings",
      caption: "Openwork gold pendant set",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-filigree-pendant-set.jpg",
      alt: "Gold filigree pendant and matching earrings with red accents",
      caption: "Filigree pendant set",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-ruby-pendant-set.jpg",
      alt: "Gold pendant and matching earrings with ruby accents",
      caption: "Ruby-accented pendant set",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-geometric-pendant-set.jpg",
      alt: "Geometric gold pendant and matching earrings with diamond accents",
      caption: "Geometric pendant set",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-openwork-oval-pendant-set.jpg",
      alt: "Oval openwork gold pendant and matching earrings",
      caption: "Openwork oval pendant set",
      imageClass: "bg-[#F7F3EB]",
    },
    {
      src: "/wattamwar-ganesh-pendant.jpg",
      alt: "Gold Ganesh pendant on a dark background",
      caption: "Gold Ganesh pendant",
      imageClass: "bg-[#EFE7DA]",
    },
  ];
  const galleryItems = [
    ...localGalleryItems,
    ...uploadedGallery.filter((item) => !localGalleryItems.some((existing) => existing.src === item.url)).map((item) => ({ src: item.url, alt: item.altText, caption: item.caption || item.altText, imageClass: "bg-[#F7F3EB]" })),
  ];

  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNewsletterBusy(true); setNewsletterMessage("");
    try { await apiRequest("/newsletter", { method: "POST", body: JSON.stringify({ email: newsletterEmail, consent: true }) }); setNewsletterMessage("You’re subscribed to showroom notes."); setNewsletterEmail(""); }
    catch (cause) { setNewsletterMessage(cause instanceof Error ? cause.message : "Subscription could not be saved."); }
    finally { setNewsletterBusy(false); }
  }

  return (
    <main>
      <section id="hero" className="hero-video-section relative isolate flex h-[85vh] min-h-[600px] w-full items-center overflow-hidden bg-[#35151E] lg:h-screen">
        <div className="hero-video-poster absolute inset-0" aria-hidden="true">
          <ProductImage
            src="/wattamwar-gold-floral-pendant-set.jpg"
            alt=""
            loading="eager"
            className="size-full"
            imageClassName="size-full object-cover object-center"
          />
        </div>
        {!heroVideoFailed && !heroReducedMotion && <video
          className={`hero-video absolute inset-0 size-full object-cover object-center ${heroVideoReady ? "hero-video-ready" : ""}`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/wattamwar-gold-floral-pendant-set.jpg"
          aria-hidden="true"
          onCanPlay={() => setHeroVideoReady(true)}
          onError={() => setHeroVideoFailed(true)}
        >
          <source src="/videos/wattamwaranimation.mp4" type="video/mp4" />
        </video>}
        <div className="hero-video-overlay absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto w-full min-w-0 max-w-[1480px] px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
          <div className="hero-copy min-w-0 max-w-[690px]">
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C6A46A]">
            Wattamwar Jewellers · Since 1958
          </p>
          <h1 className="max-w-2xl break-words font-serif text-[34px] italic leading-[1.06] text-[#F7F3EB] sm:text-[54px] lg:text-[78px]">
            Jewellery that makes every moment timeless.
          </h1>
          <p className="mt-6 w-full max-w-md break-words text-sm leading-7 text-[#F7F3EB]/85 sm:text-base">
            Heritage craftsmanship, diamonds, and precious gemstones thoughtfully curated to honor your most cherished occasions.
          </p>
          <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              to="/catalogue"
              className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#C6A46A] px-6 text-xs font-medium text-[#35151E] transition-colors hover:bg-[#D2B77D] sm:justify-start"
            >
              Explore Collection <ArrowUpRight size={16} />
            </Link>
            <Link
              to="/contact?section=appointment"
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#C6A46A] bg-black/10 px-5 text-xs text-[#F7F3EB] hover:bg-[#F7F3EB]/10 sm:justify-start"
            >
              Book an Appointment <ArrowRight size={14} />
            </Link>
          </div>
          <p className="mt-12 flex items-center gap-2 text-[9px] tracking-[0.15em] text-[#F7F3EB]/70">
            <span className="h-px w-9 bg-[#C6A46A]" />
            DIRECT SHOWROOM ENQUIRIES
          </p>
          </div>
        </div>
        <a href="#collections" className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-3 text-[9px] tracking-[0.2em] text-[#F7F3EB]/80 transition-colors hover:text-[#C6A46A] sm:flex">
          <span className="h-px w-8 bg-[#C6A46A]/80" /> SCROLL TO DISCOVER <span className="h-px w-8 bg-[#C6A46A]/80" />
        </a>
      </section>

      <section id="collections" className="mx-auto max-w-[1480px] px-4 py-14 sm:px-7 sm:py-18 lg:px-12 lg:py-24">
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div><p className="mb-2 text-[9px] font-semibold tracking-[0.2em] text-[#C6A46A]">THE COLLECTIONS</p><h2 className="font-serif text-3xl text-[#35151E] sm:text-4xl">Pieces for every chapter</h2></div>
          <Link to="/catalogue" className="hidden items-center gap-1 text-[11px] text-[#35151E] sm:inline-flex">View all jewellery <ArrowRight size={14} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-6">
          {[
            { title: "Gold Jewellery", category: "gold", image: products.find((product) => /gold/i.test(product.material))?.image || "/wattamwar-gold-floral-pendant-set.jpg", alt: "Gold jewellery from the current catalogue" },
            { title: "Diamond Jewellery", category: "diamond", image: products.find((product) => /diamond/i.test(product.material))?.image || "/wattamwar-diamond-cluster-ring.jpg", alt: "Diamond jewellery from the current catalogue" },
            { title: "Bridal Collection", category: "Bridal", image: products.find((product) => product.category.toLowerCase() === "bridal")?.image || "/wattamwar-pearl-ruby-necklace-set.jpg", alt: "Bridal jewellery from the current catalogue" },
            { title: "Rings", category: "Rings", image: products.find((product) => product.category.toLowerCase() === "rings")?.image || "/wattamwar-diamond-cluster-ring.jpg", alt: "Rings from the current catalogue" },
            { title: "Necklaces", category: "Necklaces", image: products.find((product) => product.category.toLowerCase() === "necklaces")?.image || "/wattamwar-pearl-ruby-necklace-set.jpg", alt: "Necklaces from the current catalogue" },
            { title: "Earrings", category: "Earrings", image: products.find((product) => product.category.toLowerCase() === "earrings")?.image || "/wattamwar-gold-floral-pendant-set.jpg", alt: "Earrings from the current catalogue" },
          ].map((item, index) => <Link key={item.title} to={`/catalogue?category=${encodeURIComponent(item.category)}`} className="group block">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#EFE7DA]">
              <ProductImage src={item.image} alt={item.alt} className="size-full" imageClassName="size-full object-contain p-5 transition-transform duration-700 group-hover:scale-105 sm:p-8" />
              <span className="absolute left-3 top-3 text-[9px] tracking-[0.16em] text-[#81746B]">0{index + 1}</span>
            </div>
            <div className="flex items-center justify-between border-b border-[#E4D9C5] py-3"><h3 className="font-serif text-lg text-[#35151E] sm:text-xl">{item.title}</h3><ArrowUpRight size={15} className="text-[#C6A46A] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></div>
          </Link>)}
        </div>
      </section>

      <section className="border-y border-[#E4D9C5] bg-[#F7F3EB] text-[#44352F]">
        <div className="mx-auto max-w-[1480px] px-4 py-10 sm:px-7 sm:py-12 lg:px-12 lg:py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div><p className="mb-2 text-[9px] font-semibold tracking-[0.2em] text-[#C6A46A]">A CLOSER LOOK · WATTAMWAR JEWELLERS</p><h2 className="font-serif text-3xl text-[#35151E] sm:text-4xl">Details worth keeping</h2></div>
            {SHOP_CONFIG.instagramUrl && <a href={SHOP_CONFIG.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 border-b border-[#C6A46A] text-[10px] text-[#35151E]">Follow the collection <ArrowUpRight size={14} /></a>}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
            {galleryItems.slice(0, 4).map((item) => (
              <figure key={item.src} className="group overflow-hidden border border-[#E4D9C5] bg-[#F7F3EB]">
                <ProductImage
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="block aspect-[4/5] w-full"
                  imageClassName={`size-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.025] sm:p-5 ${item.imageClass}`}
                />
                <figcaption className="border-t border-[#E4D9C5] px-2 py-3 text-[9px] tracking-wide text-[#44352F] sm:px-4 sm:text-[10px]">
                  {item.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {products.find((product) => product.category.toLowerCase() === "bridal") && (() => {
        const bridalPiece = products.find((product) => product.category.toLowerCase() === "bridal")!;
        return <section className="mx-auto grid max-w-[1480px] gap-7 px-4 py-14 sm:px-7 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:px-12 lg:py-20">
          <Link to={`/product/${bridalPiece.id}`} className="group relative block aspect-[4/3] overflow-hidden border border-[#E4D9C5] bg-[#EFE7DA] sm:aspect-[5/4]">
            <ProductImage src={bridalPiece.image} alt={bridalPiece.name} className="size-full" imageClassName="size-full object-contain p-5 transition-transform duration-700 group-hover:scale-[1.035] sm:p-10" />
            <span className="absolute bottom-4 left-4 bg-[#F7F3EB]/95 px-3 py-2 text-[9px] tracking-[.16em] text-[#35151E]">BRIDAL EDIT</span>
          </Link>
          <div className="max-w-xl py-2">
            <p className="text-[9px] font-semibold tracking-[.2em] text-[#C6A46A]">A PIECE FOR THE OCCASION</p>
            <h2 className="mt-3 font-serif text-3xl leading-tight text-[#35151E] sm:text-5xl">The bridal collection</h2>
            <p className="mt-4 font-serif text-xl text-[#44352F]">{bridalPiece.name}</p>
            {bridalPiece.material && <p className="mt-2 text-xs text-[#81746B]">{bridalPiece.material}</p>}
            <p className="mt-4 max-w-lg text-sm leading-7 text-[#81746B]">Explore a bridal piece from the current catalogue and contact the showroom to confirm its details and availability.</p>
            <Link to={`/product/${bridalPiece.id}`} className="mt-6 inline-flex min-h-11 items-center gap-2 border-b border-[#C6A46A] text-xs text-[#35151E]">View this piece <ArrowRight size={15} /></Link>
          </div>
        </section>;
      })()}

      {!catalogueLoading && !catalogueError && products.length === 0 && <section className="mx-auto max-w-[1480px] px-4 pt-10 sm:px-7 lg:px-12">
        <div className="border border-[#E4D9C5] bg-[#F7F3EB] px-5 py-6 sm:flex sm:items-center sm:justify-between sm:px-8">
          <div><h2 className="font-serif text-2xl text-[#44352F]">No jewellery is listed online right now</h2><p className="mt-2 text-xs leading-5 text-[#81746B]">Please contact the showroom for current pieces and availability.</p></div>
          <Link to="/contact" className="mt-4 inline-flex min-h-10 items-center border border-[#C6A46A] px-4 text-xs text-[#35151E] sm:mt-0">Contact the showroom</Link>
        </div>
      </section>}

      <section className="border-y border-[#E4D9C5] bg-[#F7F3EB]">
        <div className="mx-auto grid max-w-[1480px] divide-y divide-[#E4D9C5] px-6 py-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-12">
          <TrustItem
            icon={MessageCircle}
            title="Talk to the showroom"
            detail="Questions are welcome"
          />
          <TrustItem
            icon={Sparkles}
            title="Explore at your pace"
            detail="Explore the jewellery collection"
          />
          <TrustItem
            icon={Phone}
            title="Enquire directly"
            detail="A direct showroom conversation"
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1480px] px-4 py-14 sm:px-7 lg:px-12 lg:py-20">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
              BROWSE BY MOOD
            </p>
            <h2 className="font-serif text-3xl text-[#44352F]">
              A place to begin
            </h2>
          </div>
          <Link
            to="/catalogue"
            className="hidden items-center gap-1 text-[11px] text-[#35151E] sm:inline-flex"
          >
            All categories <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.filter((item) => item.value !== "all").slice(0, 4).map((item) => {
            const categoryProduct = products.find((product) => product.category.toLowerCase() === item.label.toLowerCase())
              ?? products.find((product) => {
                const value = item.value.toLowerCase();
                const category = product.category.toLowerCase();
                const materials = `${product.material} ${product.gemstone}`.toLowerCase();
                return category.includes(value) || (value === "gold" && /gold/.test(materials)) || (value === "diamond" && /diamond/.test(materials)) || (value.startsWith("gold-") && category.includes("ring") && /gold/.test(materials));
              });
            if (!categoryProduct) return null;
            return (
              <ImageCategoryCard
                key={item.value}
                to={`/catalogue?category=${encodeURIComponent(item.value)}`}
                src={categoryProduct.image}
                alt={`${item.label} jewellery collection`}
                title={item.label}
              />
            );})}
        </div>
      </section>

      <section className="border-y border-[#E4D9C5] bg-[#F7F3EB]">
        <div className="mx-auto max-w-[1480px] px-4 py-14 sm:px-7 lg:px-12">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
                OCCASION EDITS
              </p>
              <h2 className="font-serif text-3xl text-[#44352F]">
                Jewellery for the moment
              </h2>
            </div>
            <Link
              to="/match-finder"
              className="inline-flex items-center gap-1 text-[10px] text-[#35151E]"
            >
              Jewellery match finder <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {OCCASIONS.map((occasion) => {
              const occasionProduct = products.find((product) => occasion.categories.some((category) => product.category.toLowerCase().includes(category.toLowerCase())));
              if (!occasionProduct) return null;
              return (
              <Link
                key={occasion.slug}
                to={`/occasions/${occasion.slug}`}
                className="group relative aspect-[0.9] overflow-hidden bg-[#EFE7DA]"
              >
                <img
                  src={occasionProduct.image}
                  alt={`${occasion.title} jewellery collection`}
                  loading="lazy"
                  className="size-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03] sm:p-5"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-4 pt-12 text-white">
                  <strong className="font-serif text-lg font-normal">
                    {occasion.title}
                  </strong>
                  <span className="mt-1 block text-[9px] text-white/80">
                    Explore edit{" "}
                    <ArrowUpRight size={12} className="ml-1 inline" />
                  </span>
                </span>
              </Link>
            );})}
          </div>
        </div>
      </section>

      {products.length > 0 && <>
      <ProductSection
        eyebrow="THE WATTAMWAR EDIT"
        title="Featured jewellery"
        products={featured}
        wishlistIds={wishlistIds}
        onToggleWishlist={onToggleWishlist}
        link="/catalogue?category=featured"
      />
      <ProductSection
        eyebrow="FRESH FINDS"
        title="New arrivals"
        products={arrivals}
        wishlistIds={wishlistIds}
        onToggleWishlist={onToggleWishlist}
        link="/catalogue?category=new"
        muted
      />
      <ProductSection
        eyebrow="POPULAR PIECES"
        title="Bestsellers"
        products={popular}
        wishlistIds={wishlistIds}
        onToggleWishlist={onToggleWishlist}
        link="/catalogue?category=bestseller"
      />
      </>}

      {recentlyViewed.length > 0 && (
        <section className="mx-auto max-w-[1480px] px-4 py-12 sm:px-7 lg:px-12">
          <div className="mb-6">
            <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
              PICK UP WHERE YOU LEFT OFF
            </p>
            <h2 className="font-serif text-3xl text-[#44352F]">
              Recently viewed
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 sm:gap-x-5">
            {recentlyViewed.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </section>
      )}
      <section className="border-y border-[#E4D9C5] bg-[#F7F3EB]">
        <div className="mx-auto max-w-[1480px] px-5 py-12 sm:px-8 lg:px-12">
          <p className="text-[9px] font-semibold tracking-[.18em] text-[#C6A46A]">THE WATTAMWAR EXPERIENCE</p>
          <h2 className="mt-2 font-serif text-3xl text-[#44352F]">A considered way to discover jewellery</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[["Speak with the showroom", "Ask about current availability and details before placing an order."], ["Explore at your own pace", "Compare categories, save pieces, and return to your shortlist."], ["Confirm before purchase", "Order requests remain pending until the showroom confirms the details."]].map(([title, detail]) => <article key={title} className="border border-[#E4D9C5] bg-[#F7F3EB] p-5"><h3 className="font-serif text-xl text-[#35151E]">{title}</h3><p className="mt-2 text-xs leading-5 text-[#81746B]">{detail}</p></article>)}
          </div>
        </div>
      </section>
      {products[0] && <section className="mx-auto grid max-w-[1480px] gap-8 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-12 lg:py-20">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#EFE7DA]">
          <ProductImage src={products[0].image} alt={products[0].name} className="size-full" imageClassName="size-full object-contain p-5 sm:p-8" loading="eager" />
        </div>
        <div className="max-w-xl">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#C6A46A]">THE WATTAMWAR POINT OF VIEW</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight text-[#44352F] sm:text-5xl">Jewellery to mark your moments.</h2>
          <p className="mt-5 text-sm leading-7 text-[#81746B]">Explore the collection at your own pace. Save the pieces that speak to you, then connect with our showroom to confirm details and availability.</p>
          <Link to="/about" className="mt-7 inline-flex min-h-11 items-center gap-2 border-b border-[#C6A46A] text-xs font-medium text-[#35151E]">Discover our story <ArrowRight size={15} /></Link>
        </div>
      </section>}
      <section className="border-y border-[#E4D9C5] bg-[#EFE7DA]">
        <div className="mx-auto grid max-w-[1480px] gap-8 px-5 py-12 sm:px-8 sm:py-14 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:gap-16 lg:px-12 lg:py-18">
          <div><p className="text-[9px] font-semibold tracking-[.2em] text-[#C6A46A]">OUR HERITAGE · SINCE 1958</p><h2 className="mt-3 font-serif text-3xl leading-tight text-[#35151E] sm:text-4xl">Jewellery heritage since 1958.</h2><p className="mt-4 max-w-lg text-xs leading-6 text-[#81746B]">Pralhadrao Bheemrao Wattamwar Jewellers was established in 1958. The business specialises in customized gold jewellery, customized silver jewellery, and traditional jewellery.</p><Link to="/about" className="mt-5 inline-flex min-h-10 items-center gap-2 border-b border-[#C6A46A] text-xs text-[#35151E]">Explore our story <ArrowRight size={14} /></Link></div>
          <div className="grid gap-2 sm:grid-cols-3">{["Customized gold jewellery", "Customized silver jewellery", "Traditional jewellery"].map((speciality, index) => <article key={speciality} className="border border-[#DCCFB9] bg-[#F7F3EB] p-5 sm:min-h-32"><span className="text-[9px] tracking-[.15em] text-[#C6A46A]">0{index + 1}</span><h3 className="mt-5 font-serif text-lg leading-snug text-[#35151E]">{speciality}</h3></article>)}</div>
        </div>
      </section>
      <section className="border-y border-[#E4D9C5] bg-[#35151E] text-[#F7F3EB]">
        <div className="mx-auto grid max-w-[1480px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20 lg:px-12 lg:py-20">
          <div><p className="text-[9px] font-semibold tracking-[0.2em] text-[#C6A46A]">MADE WITH MEANING</p><h2 className="mt-3 max-w-lg font-serif text-4xl leading-tight sm:text-5xl">Craft, care, and the details that matter.</h2><p className="mt-5 max-w-lg text-sm leading-7 text-white/70">Every piece deserves a closer look. Our showroom team is here to help you understand the details, explore your options, and find jewellery that feels like yours.</p><Link to="/about" className="mt-7 inline-flex min-h-11 items-center gap-2 border-b border-[#C6A46A] text-xs">Our craftsmanship <ArrowRight size={15} /></Link></div>
          <div className="grid gap-px border border-white/15 bg-[#F7F3EB]/15 sm:grid-cols-3">{[["01", "Personal guidance", "A considered conversation, at your pace."], ["02", "Thoughtful selection", "Explore gold, diamond, bridal and everyday pieces."], ["03", "Showroom care", "Get help with details and current availability."]].map(([number, title, detail]) => <article key={number} className="bg-[#35151E] p-5 sm:p-6"><span className="text-[10px] tracking-[0.16em] text-[#C6A46A]">{number}</span><h3 className="mt-5 font-serif text-xl">{title}</h3><p className="mt-2 text-xs leading-5 text-white/65">{detail}</p></article>)}</div>
        </div>
      </section>
      <section className="mx-auto flex max-w-[1480px] flex-col gap-6 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-16">
        <div><p className="text-[9px] font-semibold tracking-[0.2em] text-[#C6A46A]">A PERSONAL VISIT</p><h2 className="mt-2 font-serif text-3xl text-[#35151E] sm:text-4xl">Discover your favourites in person.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-[#81746B]">Visit the showroom for a closer look or send us an enquiry. We’ll help you take the next step.</p></div>
        <div className="flex flex-wrap gap-3"><Link to="/contact?section=appointment" className="inline-flex min-h-12 items-center gap-2 bg-[#35151E] px-5 text-xs text-white hover:bg-[#4B2B34]">Book an Appointment <ArrowUpRight size={15} /></Link><Link to="/contact" className="inline-flex min-h-12 items-center gap-2 border border-[#C6A46A] px-5 text-xs text-[#35151E] hover:bg-[#F7F3EB]">Make an Enquiry <ArrowRight size={15} /></Link></div>
      </section>
      <section className="border-y border-[#C6A46A] bg-[#EFE7DA]">
        <div className="mx-auto grid max-w-[1200px] gap-6 px-5 py-12 sm:grid-cols-[1fr_auto] sm:items-center sm:px-8">
          <div><p className="text-[9px] font-semibold tracking-[.18em] text-[#C6A46A]">A WATTAMWAR NOTE</p><h2 className="mt-2 font-serif text-3xl text-[#44352F]">{content?.newsletterTitle || "Collection news, occasionally."}</h2><p className="mt-2 text-xs leading-5 text-[#81746B]">{content?.newsletterDescription || "Join the email list for showroom updates. You can unsubscribe at any time."}</p></div>
          <form onSubmit={(e) => void subscribe(e)} className="flex flex-wrap gap-2"><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" required value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.currentTarget.value)} placeholder="Your email address" className="h-11 min-w-52 border border-[#E4D9C5] bg-[#F7F3EB] px-3 text-xs"/><button disabled={newsletterBusy} className="h-11 bg-[#35151E] px-5 text-xs text-white disabled:opacity-60">{newsletterBusy ? "Saving…" : "Subscribe"}</button>{newsletterMessage && <p role="status" className="w-full text-[10px] text-[#44352F]">{newsletterMessage}</p>}</form>
        </div>
      </section>
    </main>
  );
}

function TrustItem({
  icon: Icon,
  title,
  detail,
}: {
  icon: LucideIcon;
  title: string;
  detail: string;
}) {
  return (
    <div className="flex items-center gap-3 py-4 sm:px-5">
      <span className="grid size-9 place-items-center rounded-full bg-[#EFE7DA] text-[#35151E]">
        <Icon size={16} />
      </span>
      <div>
        <p className="text-xs font-medium text-[#44352F]">{title}</p>
        <p className="mt-1 text-[10px] text-[#81746B]">{detail}</p>
      </div>
    </div>
  );
}

function ProductSection({
  eyebrow,
  title,
  products,
  wishlistIds,
  onToggleWishlist,
  link,
  muted = false,
}: ProductSectionProps) {
  return (
    <section
      className={`border-y border-[#E4D9C5] ${muted ? "bg-[#F7F3EB]" : "bg-[#F7F3EB]"}`}
    >
      <div className="mx-auto max-w-[1480px] px-4 py-14 sm:px-7 lg:px-12">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
              {eyebrow}
            </p>
            <h2 className="font-serif text-3xl text-[#44352F]">{title}</h2>
          </div>
          <Link
            to={link}
            className="inline-flex shrink-0 items-center gap-1 text-[10px] text-[#35151E]"
          >
            View edit <ArrowRight size={14} />
          </Link>
        </div>
        {products.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4 sm:gap-x-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        ) : (
          <p className="py-6 text-sm text-[#81746B]">
            The collection is being updated. Contact the showroom for current pieces.
          </p>
        )}
      </div>
    </section>
  );
}

export function CataloguePage({
  categories,
  products,
  catalogueLoading,
  catalogueError,
  category,
  priceRange,
  search,
  sort,
  onCategoryChange,
  onPriceRangeChange,
  onSearchChange,
  onSortChange,
  onReset,
  wishlistIds,
  onToggleWishlist,
}: CataloguePageProps) {
  const normalizedSearch = search.trim().toLowerCase();
  let filtered = products.filter((product) => {
    const matchesCategory =
      category === "all" ||
      (category === "gold" && /gold/i.test(product.material)) ||
      (category === "diamond" &&
        /diamond/i.test(`${product.material} ${product.gemstone}`)) ||
      (category === "gold-rings" &&
        product.category === "Rings" && /gold/i.test(product.material)) ||
      (category === "wedding-rings" && product.category === "Rings") ||
      (category === "diamond-rings" &&
        product.category === "Rings" && /diamond/i.test(`${product.material} ${product.gemstone}`)) ||
      (category === "featured" && product.featured) ||
      (category === "new" && product.newArrival) ||
      (category === "bestseller" && product.bestseller) ||
      product.category === category;
    const matchesPrice =
      product.price === undefined
        ? priceRange.min === 0 && priceRange.max === Infinity
        : product.price >= priceRange.min && product.price < priceRange.max;
    const searchable =
      `${product.name} ${product.code} ${product.category} ${product.material} ${product.gemstone}`.toLowerCase();
    return (
      matchesCategory && matchesPrice && searchable.includes(normalizedSearch)
    );
  });
  if (sort === "price-asc")
    filtered = [...filtered].sort(
      (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
    );
  if (sort === "price-desc")
    filtered = [...filtered].sort(
      (a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity),
    );
  if (sort === "featured")
    filtered = [...filtered].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
    );
  if (sort === "name")
    filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main>
      <section className="mx-auto max-w-[1480px] px-4 pt-6 sm:px-7 lg:px-12 lg:pt-8">
        <div className="mb-3 flex items-center gap-2 text-[10px] text-[#81746B]">
          <Link to="/" className="hover:text-[#35151E]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#35151E]">
            {categories.find((item) => item.value === category)?.label ||
              "All jewellery"}
          </span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4D9C5] pb-5">
          <div>
            <p className="text-[9px] font-semibold tracking-[0.16em] text-[#C6A46A]">
              WATTAMWAR JEWELLERS CATALOGUE
            </p>
            <h1 className="mt-2 font-serif text-3xl text-[#44352F] sm:text-4xl">
              Jewellery collection
            </h1>
          </div>
          <p className="max-w-md text-xs leading-5 text-[#81746B]">
            Browse the pieces currently listed by the showroom. Contact us to
            confirm details and availability.
          </p>
        </div>
        <div className="category-scroll -mx-4 flex gap-2 overflow-x-auto px-4 py-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {[
            { label: "Featured", value: "featured" as const },
            { label: "New arrivals", value: "new" as const },
            { label: "Popular", value: "bestseller" as const },
            ...categories,
          ].map((item) => (
            <button
              key={`${item.value}-${item.label}`}
              type="button"
              onClick={() => onCategoryChange(item.value)}
              aria-pressed={category === item.value}
              className={`shrink-0 border px-3.5 py-2 text-[10px] transition-colors ${category === item.value ? "border-[#35151E] bg-[#35151E] text-white" : "border-[#E4D9C5] bg-[#F7F3EB] text-[#44352F] hover:border-[#C6A46A] hover:text-[#35151E]"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label className="mb-5 flex h-10 max-w-sm items-center gap-2 border-b border-[#E4D9C5] px-2 text-[#81746B] focus-within:border-[#35151E]">
          <span className="sr-only">Search catalogue</span>
          <input
            value={search}
            onChange={(event) => onSearchChange(event.currentTarget.value)}
            placeholder="Search name, code, material"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#81746B]"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </label>
      </section>
      {catalogueLoading ? (
        <p role="status" className="mx-auto max-w-[1480px] px-4 py-16 text-center text-sm text-[#81746B] sm:px-7 lg:px-12">Loading jewellery collection…</p>
      ) : catalogueError ? (
        <p role="alert" className="mx-auto max-w-[1480px] px-4 py-16 text-center text-sm text-[#81746B] sm:px-7 lg:px-12">The collection could not be loaded. Please use “Try again” above to reconnect.</p>
      ) : (
        <Catalogue
          categories={categories}
          products={filtered}
          category={category}
          setCategory={onCategoryChange}
          priceRange={priceRange}
          setPriceRange={onPriceRangeChange}
          sort={sort}
          setSort={onSortChange}
          wishlistIds={wishlistIds}
          onToggleWishlist={onToggleWishlist}
        />
      )}
      <section className="mx-auto max-w-[1480px] px-4 pb-12 sm:px-7 lg:px-12">
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] text-[#35151E] underline underline-offset-4"
        >
          Clear filters and search
        </button>
      </section>
    </main>
  );
}

export function WishlistPage({
  products,
  wishlistIds,
  onToggleWishlist,
}: SharedProductProps & { products: Product[] }) {
  const [copyMessage, setCopyMessage] = useState("");
  const savedProducts = products.filter((product) =>
    wishlistIds.includes(product.id),
  );
  const shareMessage = `My Wattamwar Jewellers saved collection:\n${savedProducts
    .map(
      (product) =>
        `${product.name} (${product.code}): ${window.location.origin}/product/${product.id}`,
    )
    .join("\n")}`;

  async function copyCollection() {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopyMessage("Collection links copied.");
    } catch {
      setCopyMessage(
        "Copy is unavailable in this browser. Use the WhatsApp share instead.",
      );
    }
  }

  return (
    <main className="mx-auto max-w-[1480px] px-4 py-9 sm:px-7 sm:py-11 lg:px-12 lg:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
            SAVED ON THIS DEVICE
          </p>
          <h1 className="font-serif text-3xl text-[#44352F] sm:text-4xl">
            My Jewellery Box
          </h1>
          <p className="mt-2 text-xs text-[#81746B]">
            Your saved pieces stay in this browser; no login is needed.
          </p>
        </div>
        {savedProducts.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 border border-[#C6A46A] px-4 text-xs text-[#35151E] hover:bg-[#EFE7DA]"
            >
              <Share2 size={15} /> Share collection on WhatsApp
            </a>
            <button
              type="button"
              onClick={copyCollection}
              className="inline-flex min-h-10 items-center gap-2 text-xs text-[#35151E] underline underline-offset-4"
            >
              {copyMessage ? <Check size={14} /> : <Copy size={14} />}
              {copyMessage ? "Copied" : "Copy links"}
            </button>
            {copyMessage && (
              <span role="status" className="sr-only">
                {copyMessage}
              </span>
            )}
          </div>
        )}
      </div>
      {savedProducts.length ? (
        <ProductGrid
          products={savedProducts}
          wishlistIds={wishlistIds}
          onToggleWishlist={onToggleWishlist}
        />
      ) : (
        <div className="border-y border-[#E4D9C5] py-16 text-center">
          <p className="font-serif text-2xl text-[#44352F]">
            Your jewellery box is ready to fill.
          </p>
          <p className="mt-2 text-xs text-[#81746B]">
            Save pieces as you browse, then come back to compare them.
          </p>
          <Link
            to="/catalogue"
            className="mt-5 inline-flex items-center gap-2 text-xs text-[#35151E] underline underline-offset-4"
          >
            Explore jewellery <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </main>
  );
}

export function ComparePage({
  products,
}: {
  products: Product[];
}) {
  const { compareIds, toggleCompare, clearCompare } = useCompare();
  const compared = compareIds
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is Product => product !== undefined);

  return (
    <main className="mx-auto max-w-[1480px] px-4 py-9 sm:px-7 sm:py-11 lg:px-12 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
            SIDE-BY-SIDE DETAILS
          </p>
          <h1 className="font-serif text-3xl text-[#44352F] sm:text-4xl">
            Compare jewellery
          </h1>
          <p className="mt-2 text-xs text-[#81746B]">
            Compare up to three pieces. Confirm specifications and prices with
            the showroom.
          </p>
        </div>
        {compared.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex min-h-10 items-center gap-2 text-xs text-[#35151E] underline underline-offset-4"
          >
            <X size={14} /> Clear comparison
          </button>
        )}
      </div>
      {compared.length === 0 ? (
        <div className="mt-10 border-y border-[#E4D9C5] py-16 text-center">
          <Scale size={22} className="mx-auto text-[#35151E]" />
          <p className="mt-4 font-serif text-2xl text-[#44352F]">
            Choose up to three pieces to compare.
          </p>
          <Link
            to="/catalogue"
            className="mt-5 inline-flex items-center gap-2 text-xs text-[#35151E] underline underline-offset-4"
          >
            Browse catalogue <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="mt-9 overflow-x-auto border border-[#E4D9C5]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="w-40 bg-[#EFE7DA] p-4 text-[10px] font-semibold uppercase tracking-wide text-[#81746B]"
                >
                  Product details
                </th>
                {compared.map((product) => (
                  <th
                    key={product.id}
                    scope="col"
                    className="min-w-52 border-l border-[#E4D9C5] p-4 align-top"
                  >
                    <Link
                      to={`/product/${product.id}`}
                      className="font-serif text-lg text-[#35151E] hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-[10px] text-[#81746B]">
                      Code {product.code}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleCompare(product.id)}
                      className="mt-3 text-[10px] text-[#81746B] underline underline-offset-4"
                    >
                      Remove
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                {
                  label: "Price",
                  getValue: (product: Product) =>
                    product.price === undefined
                      ? "Price on enquiry"
                      : formatPrice(product.price, product.currency),
                },
                {
                  label: "Category",
                  getValue: (product: Product) => product.category,
                },
                {
                  label: "Material",
                  getValue: (product: Product) => product.material,
                },
                {
                  label: "Purity",
                  getValue: (product: Product) =>
                    product.purity || "Not provided",
                },
                {
                  label: "Approx. weight",
                  getValue: (product: Product) =>
                    product.weight || "Not provided",
                },
                {
                  label: "Gemstone",
                  getValue: (product: Product) =>
                    product.gemstone || "Not provided",
                },
              ].map((row) => (
                <tr key={row.label} className="border-t border-[#E4D9C5]">
                  <th
                    scope="row"
                    className="bg-[#F7F3EB] p-4 text-[10px] font-medium text-[#81746B]"
                  >
                    {row.label}
                  </th>
                  {compared.map((product) => (
                    <td
                      key={product.id}
                      className="border-l border-[#E4D9C5] p-4 text-[#44352F]"
                    >
                      {row.getValue(product)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export function OccasionPage({
  products,
  wishlistIds,
  onToggleWishlist,
}: SharedProductProps & { products: Product[] }) {
  const { occasion: slug } = useParams<{ occasion: string }>();
  const occasion = OCCASIONS.find((item) => item.slug === slug);

  if (!occasion) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="font-serif text-3xl">
          This occasion edit is not available.
        </h1>
        <Link
          to="/"
          className="mt-5 inline-block text-sm text-[#35151E] underline underline-offset-4"
        >
          Back to Wattamwar Jewellers
        </Link>
      </main>
    );
  }

  const occasionProducts = products.filter((product) =>
    occasion.categories.includes(product.category),
  );

  return (
    <main className="mx-auto max-w-[1480px] px-4 py-8 sm:px-7 sm:py-10 lg:px-12 lg:py-12">
      <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
        OCCASION EDIT · SAMPLE CATEGORY GROUPING
      </p>
      <h1 className="font-serif text-3xl text-[#44352F] sm:text-4xl">
        {occasion.title} jewellery
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#81746B]">
        {occasion.description}. This edit groups existing catalogue categories;
        it does not imply an item is reserved for an occasion.
      </p>
      <div className="mt-8">
        <ProductGrid
          products={occasionProducts}
          wishlistIds={wishlistIds}
          onToggleWishlist={onToggleWishlist}
        />
      </div>
    </main>
  );
}

export function MatchFinderPage({
  products,
  categories,
  wishlistIds,
  onToggleWishlist,
}: SharedProductProps & { products: Product[]; categories: CategoryOption[] }) {
  const [occasion, setOccasion] = useState("");
  const [budgetLabel, setBudgetLabel] = useState(PRICE_RANGES[0].label);
  const [jewelleryType, setJewelleryType] = useState<CatalogueCategory>("all");
  const [hasSearched, setHasSearched] = useState(false);
  const budget =
    PRICE_RANGES.find((range) => range.label === budgetLabel) ??
    PRICE_RANGES[0];
  const selectedOccasion = OCCASIONS.find((item) => item.slug === occasion);
  const matches = products.filter((product) => {
    const matchesOccasion =
      !selectedOccasion ||
      selectedOccasion.categories.includes(product.category);
    const matchesType =
      jewelleryType === "all" ||
      (jewelleryType === "gold" &&
        /gold/i.test(product.material)) ||
      (jewelleryType === "diamond" &&
        /diamond/i.test(`${product.material} ${product.gemstone}`)) ||
      (jewelleryType === "gold-rings" &&
        product.category === "Rings" && /gold/i.test(product.material)) ||
      (jewelleryType === "wedding-rings" && product.category === "Rings") ||
      (jewelleryType === "diamond-rings" &&
        product.category === "Rings" && /diamond/i.test(`${product.material} ${product.gemstone}`)) ||
      product.category === jewelleryType;
    const matchesBudget =
      budget.max === Infinity ||
      (product.price !== undefined &&
        product.price >= budget.min &&
        product.price < budget.max);
    return matchesOccasion && matchesType && matchesBudget;
  });

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-7 sm:py-10 lg:px-12 lg:py-12">
      <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
        A FEW THOUGHTFUL QUESTIONS
      </p>
      <h1 className="font-serif text-3xl text-[#44352F] sm:text-4xl">
        Jewellery Match Finder
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#81746B]">
        Choose what you have in mind. Recommendations come from the jewellery
        currently listed in the catalogue.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setHasSearched(true);
        }}
        className="mt-8 grid gap-5 border border-[#E4D9C5] bg-[#F7F3EB] p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-4"
      >
        <label className="grid gap-2 text-[11px] text-[#44352F]">
          Occasion
          <select
            value={occasion}
            onChange={(event) => setOccasion(event.currentTarget.value)}
            className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-xs"
          >
            <option value="">Any occasion</option>
            {OCCASIONS.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-[11px] text-[#44352F]">
          Budget
          <select
            value={budgetLabel}
            onChange={(event) => setBudgetLabel(event.currentTarget.value)}
            className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-xs"
          >
            {PRICE_RANGES.map((range) => (
              <option key={range.label} value={range.label}>
                {range.label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-[11px] text-[#44352F]">
          Jewellery type
          <select
            value={jewelleryType}
            onChange={(event) =>
              setJewelleryType(event.currentTarget.value as CatalogueCategory)
            }
            className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-xs"
          >
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 bg-[#35151E] px-5 text-xs text-white hover:bg-[#4B2B34]"
        >
          Find my edit <Sparkles size={15} />
        </button>
      </form>
      <p className="mt-3 text-[10px] leading-5 text-[#81746B]">
        Products without a listed price only appear under “Any price.” Please
        confirm prices with the showroom.
      </p>
      {hasSearched && (
        <section className="mt-10">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="mb-2 text-[9px] font-semibold tracking-[0.16em] text-[#C6A46A]">
                YOUR MATCHES
              </p>
              <h2 className="font-serif text-2xl text-[#44352F]">
                {matches.length} {matches.length === 1 ? "piece" : "pieces"} to
                explore
              </h2>
            </div>
            <Link
              to="/contact"
              className="text-[10px] text-[#35151E] underline underline-offset-4"
            >
              Ask the showroom
            </Link>
          </div>
          <ProductGrid
            products={matches}
            wishlistIds={wishlistIds}
            onToggleWishlist={onToggleWishlist}
          />
        </section>
      )}
    </main>
  );
}

export function AboutPage() {
  return (
    <main>
      <section className="mx-auto grid max-w-[1480px] gap-8 px-4 py-10 sm:px-7 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-16">
        <div className="flex flex-col justify-center">
          <p className="mb-3 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
            ABOUT WATTAMWAR JEWELLERS
          </p>
          <h1 className="font-serif text-4xl leading-tight text-[#44352F] sm:text-5xl">
            A more personal way to explore jewellery.
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-[#81746B]">
            Choosing jewellery is personal. Explore the pieces listed by Wattamwar Jewellers,
            then speak with the showroom about the details that
            matter to you.
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#81746B]">
            Begin with a question, an occasion, or a saved inspiration. Use the
            catalogue as a starting point, then talk with the showroom about the
            details and choices that feel right for you.
          </p>
          <Link
            to="/contact"
            className="mt-7 inline-flex min-h-12 w-fit items-center gap-2 bg-[#35151E] px-5 text-xs text-white"
          >
            Contact the showroom <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <img
            src="/wattamwar-gold-floral-pendant-set.jpg"
            alt="Gold floral pendant set from the collection"
            className="aspect-[0.78] size-full bg-[#EFE7DA] object-contain p-3 sm:p-5"
          />
          <img
            src="/wattamwar-diamond-cluster-ring.jpg"
            alt="Diamond cluster ring from the collection"
            className="mt-10 aspect-[0.78] size-full bg-[#EFE7DA] object-contain p-3 sm:p-5"
          />
        </div>
      </section>
      <section className="border-y border-[#E4D9C5] bg-[#F7F3EB]">
        <div className="mx-auto grid max-w-[1480px] gap-0 px-4 py-5 sm:grid-cols-3 sm:px-7 lg:px-12">
          {[
            {
              title: "A direct conversation",
              text: "Ask the showroom about pieces, specifications and availability.",
            },
            {
              title: "Details to confirm",
              text: "Product details and availability are shown when provided.",
            },
            {
              title: "Your own pace",
              text: "Explore online, then choose how you want to get in touch.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="border-b border-[#E4D9C5] py-5 sm:border-b-0 sm:border-r sm:px-5"
            >
              <h2 className="font-serif text-xl text-[#35151E]">
                {item.title}
              </h2>
              <p className="mt-2 text-xs leading-5 text-[#81746B]">
                {item.text}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export function ContactPage({ products }: { products: Product[] }) {
  const [searchParams] = useSearchParams();
  const section = searchParams.get("section");
  const { hash } = useLocation();
  useEffect(() => {
    const sectionId = section || hash.slice(1);
    if (sectionId === "appointment" || sectionId === "custom-design") {
      window.requestAnimationFrame(() =>
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth" }),
      );
    }
  }, [hash, section]);

  const contactBlocks = [
    ...SHOP_CONFIG.contactPersons.map((person) => ({ label: person.name, value: person.phone, icon: Phone, href: `tel:${person.phone.replace(/[^\d+]/g, "")}`, external: false })),
    ...(SHOP_CONFIG.whatsapp ? [{ label: "WHATSAPP", value: SHOP_CONFIG.whatsapp, icon: MessageCircle, href: `https://wa.me/${SHOP_CONFIG.whatsapp.replace(/\D/g, "")}`, external: true }] : []),
    ...(SHOP_CONFIG.address ? [{ label: "SHOWROOM", value: SHOP_CONFIG.address, icon: MapPin, href: undefined, external: false }] : []),
    ...(SHOP_CONFIG.openingHours ? [{ label: "OPENING HOURS", value: SHOP_CONFIG.openingHours, icon: ArrowRight, href: undefined, external: false }] : []),
    { label: "INSTAGRAM", value: "@wattamwar_jewellers", icon: ArrowUpRight, href: SHOP_CONFIG.instagramUrl, external: true },
  ];
  return (
    <main>
      <section className="mx-auto max-w-[1480px] px-4 py-8 sm:px-7 sm:py-10 lg:px-12 lg:py-12">
        <p className="mb-2 text-[9px] font-semibold tracking-[0.18em] text-[#C6A46A]">
          CONTACT
        </p>
        <h1 className="font-serif text-3xl text-[#44352F] sm:text-4xl lg:text-5xl">
          We would love to hear from you
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#81746B]">
          Generations of craftsmanship. Since 1958.
        </p>
        <p className="mt-2 text-xs text-[#81746B]">{SHOP_CONFIG.businessName}</p>
        <h2 className="mt-8 font-serif text-2xl text-[#35151E]">Speak with the showroom</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {contactBlocks.map(({ label, value, icon: Icon, href, external }) => (
            <div key={label} className="border border-[#E4D9C5] bg-[#F7F3EB] p-5">
              <Icon size={18} className="text-[#35151E]" />
              <p className="mt-4 text-[9px] font-semibold tracking-[0.15em] text-[#C6A46A]">
                {label}
              </p>
              {href ? (
                <a
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noreferrer" : undefined}
                  className="mt-2 block text-xs leading-5 text-[#35151E] underline decoration-[#C6A46A] underline-offset-4"
                >
                  {value}
                </a>
              ) : (
                <p className="mt-2 text-xs leading-5 text-[#44352F]">{value}</p>
              )}
            </div>
          ))}
        </div>
        {SHOP_CONFIG.mapEmbedUrl && <div className="mt-6 overflow-hidden border border-[#E4D9C5]">
          {SHOP_CONFIG.mapEmbedUrl ? (
            <iframe
              title="Map to Wattamwar Jewellers showroom"
              src={SHOP_CONFIG.mapEmbedUrl}
              loading="lazy"
              className="h-64 w-full border-0"
            />
          ) : (
            <div className="grid min-h-52 place-items-center bg-[#EFE7DA] text-center">
              <div className="px-5">
                <MapPin size={22} className="mx-auto text-[#81746B]" />
                <p className="mt-3 text-xs text-[#81746B]">
                  The showroom map will appear here when the business address is
                  provided.
                </p>
              </div>
            </div>
          )}
        </div>}
      </section>
      <EnquiryForm products={products} />
    </main>
  );
}
