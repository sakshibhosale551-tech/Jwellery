import { useState } from "react";
import type { FormEvent } from "react";
import { Check, Copy, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { SHOP_CONFIG } from "../config";
import type { Product } from "../types";

interface EnquiryFormProps {
  products: Product[];
  product?: Product;
}

interface EnquiryFields {
  name: string;
  phone: string;
  interest: string;
  message: string;
}

function makeEnquiry(
  fields: EnquiryFields,
  products: Product[],
  product?: Product,
): string {
  const selected =
    product || products.find((item) => item.id === fields.interest);
  const productUrl = selected
    ? `${window.location.origin}/product/${selected.id}`
    : "";

  return [
    `Enquiry for ${SHOP_CONFIG.name}`,
    `Name: ${fields.name}`,
    `Phone: ${fields.phone}`,
    `Interested in: ${selected?.name || fields.interest || "Jewellery enquiry"}`,
    ...(productUrl ? [`Product page: ${productUrl}`] : []),
    `Message: ${fields.message || "Please share more details."}`,
  ].join("\n");
}

export function EnquiryForm({ products, product }: EnquiryFormProps) {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [fields, setFields] = useState<EnquiryFields>({
    name: "",
    phone: "",
    interest: product?.id || "",
    message: "",
  });

  function updateField(field: keyof EnquiryFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setSubmitted(false);
    setCopied(false);
    setCopyError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCopied(false);
    setCopyError("");
    setSubmitted(true);
    if (SHOP_CONFIG.whatsapp) {
      const phone = SHOP_CONFIG.whatsapp.replace(/\D/g, "");
      const message = makeEnquiry(fields, products, product);
      window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer",
      );
    }
  }

  async function copyEnquiry() {
    try {
      await navigator.clipboard.writeText(makeEnquiry(fields, products, product));
      setCopied(true);
      setCopyError("");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyError("Clipboard access was unavailable. Select and copy the request text below.");
    }
  }

  return (
    <section
      id="contact"
      className="mx-auto max-w-[1480px] scroll-mt-32 px-4 py-12 sm:px-7 lg:px-12"
      aria-labelledby="enquiry-heading"
    >
      <div className="grid overflow-hidden border border-[#E4D9C5] md:grid-cols-[0.8fr_1.2fr]">
        <div className="bg-[#EFE7DA] p-6 sm:p-9">
          <p className="text-[9px] font-semibold tracking-[0.16em] text-[#C6A46A]">
            A PERSONAL ENQUIRY
          </p>
          <h2
            id="enquiry-heading"
            className="mt-3 font-serif text-3xl text-[#44352F]"
          >
            Let’s find your piece.
          </h2>
          <p className="mt-3 max-w-md text-xs leading-6 text-[#81746B]">
            Share what caught your eye, or tell us about a custom design you
            have in mind.
          </p>
          <div className="mt-7 space-y-4 text-xs">
            {SHOP_CONFIG.phone ? (
              <a
                href={`tel:${SHOP_CONFIG.phone.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-3 text-[#35151E]"
              >
                <Phone size={15} />
                {SHOP_CONFIG.phone}
              </a>
            ) : (
              <Link
                to="/contact"
                className="flex items-center gap-3 text-[#35151E]"
              >
                <Phone size={15} />
                Shop phone number to be provided
              </Link>
            )}
            {SHOP_CONFIG.whatsapp ? (
              <a
                href={`https://wa.me/${SHOP_CONFIG.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-[#35151E]"
              >
                <MessageCircle size={15} />
                WhatsApp showroom enquiry
              </a>
            ) : (
              <Link
                to="/contact"
                className="flex items-center gap-3 text-[#35151E]"
              >
                <MessageCircle size={15} />
                Contact options
              </Link>
            )}
            {SHOP_CONFIG.address && <p className="leading-5 text-[#81746B]">{SHOP_CONFIG.address}</p>}
            {SHOP_CONFIG.openingHours && <p className="text-[#81746B]">{SHOP_CONFIG.openingHours}</p>}
          </div>
          {SHOP_CONFIG.mapEmbedUrl && (
            <iframe
              title="Showroom map"
              src={SHOP_CONFIG.mapEmbedUrl}
              loading="lazy"
              className="mt-7 h-40 w-full border-0"
            />
          )}
        </div>
        <div className="p-6 sm:p-9">
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-[11px] text-[#44352F]">
              Your name
              <input
                required
                autoComplete="name"
                value={fields.name}
                onChange={(event) =>
                  updateField("name", event.currentTarget.value)
                }
                className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-sm outline-none focus:border-[#35151E]"
                placeholder="Name"
              />
            </label>
            <label className="grid gap-1.5 text-[11px] text-[#44352F]">
              Phone number
              <input
                required
                type="tel"
                autoComplete="tel"
                value={fields.phone}
                onChange={(event) =>
                  updateField("phone", event.currentTarget.value)
                }
                className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-sm outline-none focus:border-[#35151E]"
                placeholder="Your preferred contact number"
              />
            </label>
            <label className="grid gap-1.5 text-[11px] text-[#44352F] sm:col-span-2">
              Interested in
              <select
                value={product?.id || fields.interest}
                onChange={(event) =>
                  updateField("interest", event.currentTarget.value)
                }
                disabled={Boolean(product)}
                className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-sm outline-none focus:border-[#35151E]"
              >
                <option value="">Choose a piece or collection</option>
                <option value="Custom jewellery enquiry">
                  Custom jewellery enquiry
                </option>
                {products.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-[11px] text-[#44352F] sm:col-span-2">
              Message
              <textarea
                rows={3}
                value={fields.message}
                onChange={(event) =>
                  updateField("message", event.currentTarget.value)
                }
                className="resize-y border-b border-[#E4D9C5] bg-transparent px-1 py-2 text-sm outline-none focus:border-[#35151E]"
                placeholder="What would you like to know?"
              />
            </label>
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#35151E] px-5 text-xs font-medium text-white hover:bg-[#4B2B34] sm:col-span-2 sm:justify-self-start"
            >
              Prepare enquiry <MessageCircle size={15} />
            </button>
          </form>
          {submitted && (
            <div
              className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#E4D9C5] pt-4"
              role="status"
            >
              <p className="text-xs leading-5 text-[#44352F]">
                {SHOP_CONFIG.whatsapp
                  ? "WhatsApp should open with your message. Send it there to contact the showroom. If no tab opens, copy the request text below."
                  : "Your enquiry has not been sent. Copy it and share it with the showroom."}
              </p>
              <button
                type="button"
                onClick={copyEnquiry}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#35151E]"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy enquiry"}
              </button>
            </div>
          )}
          {copyError && <p role="alert" className="mt-3 text-xs text-red-800">{copyError}</p>}
          {submitted && <label className="mt-4 grid gap-1 text-[10px] text-[#81746B]">Request text<textarea readOnly value={makeEnquiry(fields, products, product)} rows={6} className="w-full border border-[#E4D9C5] bg-[#FFFEFC] p-3 text-xs leading-5 text-[#44352F]" /></label>}
        </div>
      </div>
    </section>
  );
}
