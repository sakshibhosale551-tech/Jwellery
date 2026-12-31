import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Check, Copy, ImagePlus, MessageCircle, X } from "lucide-react";
import { SHOP_CONFIG } from "../config";

interface CustomDesignFields {
  name: string;
  phone: string;
  occasion: string;
  jewelleryType: string;
  budget: string;
  description: string;
}

export function CustomJewelleryStudio() {
  const [fields, setFields] = useState<CustomDesignFields>({
    name: "",
    phone: "",
    occasion: "",
    jewelleryType: "",
    budget: "",
    description: "",
  });
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [fileError, setFileError] = useState("");

  useEffect(() => {
    if (!referenceImage) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(referenceImage);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [referenceImage]);

  function update(field: keyof CustomDesignFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setSubmitted(false);
    setCopied(false);
    setCopyError("");
  }

  function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0] ?? null;
    setFileError("");
    setSubmitted(false);
    setCopied(false);
    setCopyError("");
    if (file && !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setFileError("Choose a JPEG, PNG, WebP, or AVIF image.");
      event.currentTarget.value = "";
      setReferenceImage(null);
      return;
    }
    if (file && file.size > 8 * 1024 * 1024) {
      setFileError("Choose an image smaller than 8 MB.");
      event.currentTarget.value = "";
      setReferenceImage(null);
      return;
    }
    setReferenceImage(file);
  }

  function enquiryMessage(): string {
    return [
      `Custom jewellery enquiry for ${SHOP_CONFIG.name}`,
      `Name: ${fields.name}`,
      `Phone: ${fields.phone}`,
      `Occasion: ${fields.occasion || "Not specified"}`,
      `Jewellery type: ${fields.jewelleryType || "Not specified"}`,
      `Budget: ${fields.budget || "Please discuss"}`,
      `Design brief: ${fields.description}`,
      `Reference image selected: ${referenceImage?.name || "No image selected"}`,
    ].join("\n");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCopied(false);
    setCopyError("");
    setSubmitted(true);
    if (SHOP_CONFIG.whatsapp) {
      const number = SHOP_CONFIG.whatsapp.replace(/\D/g, "");
      window.open(
        `https://wa.me/${number}?text=${encodeURIComponent(enquiryMessage())}`,
        "_blank",
        "noopener,noreferrer",
      );
    }
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(enquiryMessage());
      setCopied(true);
      setCopyError("");
    } catch {
      setCopied(false);
      setCopyError("Clipboard access was unavailable. Select and copy the request text below.");
    }
  }

  return (
    <section
      id="custom-design"
      className="scroll-mt-32 border border-[#E4D9C5] bg-[#F7F3EB] p-5 sm:p-7"
      aria-labelledby="custom-design-title"
    >
      <p className="text-[9px] font-semibold tracking-[0.16em] text-[#C6A46A]">
        DESIGNED AROUND YOUR IDEA
      </p>
      <h2
        id="custom-design-title"
        className="mt-2 font-serif text-2xl text-[#44352F]"
      >
        Custom Jewellery Studio
      </h2>
      <p className="mt-2 text-xs leading-5 text-[#81746B]">
        Describe the piece you have in mind. You can preview a reference image
        here; this site does not upload or store it.
      </p>
      <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[11px] text-[#44352F]">
          Your name
          <input
            required
            autoComplete="name"
            minLength={2}
            maxLength={160}
            placeholder="Your full name"
            value={fields.name}
            onChange={(event) => update("name", event.currentTarget.value)}
            className="min-h-11 border border-[#E4D9C5] bg-[#FFFEFC] px-3 text-sm outline-none focus:border-[#C6A46A]"
          />
        </label>
        <label className="grid gap-1.5 text-[11px] text-[#44352F]">
          Phone number
          <input
            required
            type="tel"
            autoComplete="tel"
            minLength={7}
            maxLength={24}
            pattern="(?=.*[0-9])[0-9+() .-]{7,24}"
            title="Enter at least 7 characters including a digit."
            placeholder="Your phone number"
            value={fields.phone}
            onChange={(event) => update("phone", event.currentTarget.value)}
            className="min-h-11 border border-[#E4D9C5] bg-[#FFFEFC] px-3 text-sm outline-none focus:border-[#C6A46A]"
          />
        </label>
        <label className="grid gap-1.5 text-[11px] text-[#44352F]">
          Occasion
          <input
            value={fields.occasion}
            onChange={(event) => update("occasion", event.currentTarget.value)}
            maxLength={120}
            className="min-h-11 border border-[#E4D9C5] bg-[#FFFEFC] px-3 text-sm outline-none focus:border-[#C6A46A]"
            placeholder="Wedding, celebration, gift, or everyday wear"
          />
        </label>
        <label className="grid gap-1.5 text-[11px] text-[#44352F]">
          Jewellery type
          <input
            value={fields.jewelleryType}
            onChange={(event) =>
              update("jewelleryType", event.currentTarget.value)
            }
            maxLength={120}
            className="min-h-11 border border-[#E4D9C5] bg-[#FFFEFC] px-3 text-sm outline-none focus:border-[#C6A46A]"
            placeholder="Gold, silver, traditional, or a piece type"
          />
        </label>
        <label className="grid gap-1.5 text-[11px] text-[#44352F] sm:col-span-2">
          Budget or range
          <input
            value={fields.budget}
            onChange={(event) => update("budget", event.currentTarget.value)}
            maxLength={120}
            className="min-h-11 border border-[#E4D9C5] bg-[#FFFEFC] px-3 text-sm outline-none focus:border-[#C6A46A]"
            placeholder="Share a budget or range if you have one (optional)"
          />
        </label>
        <label className="grid gap-1.5 text-[11px] text-[#44352F] sm:col-span-2">
          Describe your design
          <textarea
            required
            minLength={10}
            maxLength={3000}
            rows={4}
            value={fields.description}
            onChange={(event) =>
              update("description", event.currentTarget.value)
            }
            className="min-h-28 resize-y border border-[#E4D9C5] bg-[#FFFEFC] px-3 py-2 text-sm outline-none focus:border-[#C6A46A]"
            placeholder="Describe the piece, materials, style, and details that matter to you."
          />
        </label>
        <div className="sm:col-span-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-[#E4D9C5] px-4 text-xs text-[#35151E] hover:bg-[#EFE7DA] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#C6A46A]">
            <ImagePlus size={16} />
            {referenceImage ? "Choose a different image" : "Choose reference image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              aria-describedby="reference-image-help"
              onChange={handleImage}
              className="sr-only"
            />
          </label>
          <p id="reference-image-help" className="mt-2 text-[10px] leading-5 text-[#81746B]">
            Image preview is local to this page and is not uploaded or included
            in the copied request. Attach it manually when you share your enquiry.
          </p>
          {referenceImage && <p className="mt-2 break-all text-[10px] text-[#44352F]">Selected: {referenceImage.name} · {(referenceImage.size / (1024 * 1024)).toFixed(1)} MB</p>}
          {fileError && (
            <p role="alert" className="mt-2 text-xs text-red-700">
              {fileError}
            </p>
          )}
          {previewUrl && (
            <div className="relative mt-4 w-fit">
              <img
                src={previewUrl}
                alt="Local preview of your selected design reference"
                className="max-h-56 max-w-full object-contain"
              />
              <button
                type="button"
                onClick={() => { setReferenceImage(null); setSubmitted(false); setCopied(false); setCopyError(""); }}
                aria-label="Remove reference image"
                className="absolute -right-3 -top-3 grid size-8 place-items-center rounded-full bg-[#F7F3EB] text-[#35151E] shadow"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#35151E] px-5 text-xs text-white sm:justify-self-start"
        >
          {SHOP_CONFIG.whatsapp ? "Continue to WhatsApp" : "Prepare custom enquiry"} <MessageCircle size={15} />
        </button>
      </form>
      {submitted && (
        <div
          className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#E4D9C5] pt-4"
          role="status"
        >
          <p className="text-xs leading-5 text-[#44352F]">
            {SHOP_CONFIG.whatsapp
              ? "WhatsApp should open with your message. Send it there and attach the selected image separately. If no WhatsApp tab opens, copy the request text below."
              : "Your brief is prepared locally and was not sent. Copy the message and share the image separately with the showroom."}
          </p>
          <button
            type="button"
            onClick={copyBrief}
            className="inline-flex items-center gap-1.5 text-[11px] text-[#35151E]"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy brief"}
          </button>
        </div>
      )}
      {copyError && <p role="alert" className="mt-3 text-xs text-red-800">{copyError}</p>}
      {submitted && <label className="mt-4 grid gap-1 text-[10px] text-[#81746B]">Request text<textarea readOnly value={enquiryMessage()} rows={8} className="w-full border border-[#E4D9C5] bg-[#FFFEFC] p-3 text-xs leading-5 text-[#44352F]" /></label>}
    </section>
  );
}
