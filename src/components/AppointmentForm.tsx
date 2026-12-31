import { useState } from "react";
import type { FormEvent } from "react";
import { CalendarDays, Check, Copy, Phone } from "lucide-react";
import { SHOP_CONFIG } from "../config";

interface VisitRequest {
  name: string;
  phone: string;
  date: string;
  time: string;
  note: string;
}

function localToday(): string {
  const date = new Date();
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function AppointmentForm() {
  const [fields, setFields] = useState<VisitRequest>({
    name: "",
    phone: "",
    date: "",
    time: "",
    note: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  function update(field: keyof VisitRequest, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setSubmitted(false);
    setCopied(false);
    setCopyError("");
  }

  function message(): string {
    return [
      `Showroom visit request for ${SHOP_CONFIG.name}`,
      `Name: ${fields.name}`,
      `Phone: ${fields.phone}`,
      `Preferred date: ${fields.date}`,
      `Preferred time: ${fields.time}`,
      `Note: ${fields.note || "No additional note"}`,
      "Please confirm availability; this is a request, not a confirmed appointment.",
    ].join("\n");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCopied(false);
    setCopyError("");
    setSubmitted(true);
    if (SHOP_CONFIG.whatsapp) {
      const phone = SHOP_CONFIG.whatsapp.replace(/\D/g, "");
      window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(message())}`,
        "_blank",
        "noopener,noreferrer",
      );
    }
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(message());
      setCopied(true);
      setCopyError("");
    } catch {
      setCopied(false);
      setCopyError("Clipboard access was unavailable. Select and copy the request text below.");
    }
  }

  return (
    <section
      id="appointment"
      className="scroll-mt-32 border border-[#E4D9C5] bg-[#F7F3EB] p-5 sm:p-7"
      aria-labelledby="visit-request-title"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center bg-[#EFE7DA] text-[#35151E]">
          <CalendarDays size={18} />
        </span>
        <div>
          <h2
            id="visit-request-title"
            className="font-serif text-2xl text-[#44352F]"
          >
            Book a showroom visit
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#81746B]">
            Send a preferred date and time. The showroom must confirm
            availability before your visit is booked.
          </p>
        </div>
      </div>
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
            className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-sm outline-none focus:border-[#35151E]"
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
            className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-sm outline-none focus:border-[#35151E]"
          />
        </label>
        <label className="grid gap-1.5 text-[11px] text-[#44352F]">
          Preferred date
          <input
            required
            type="date"
            min={localToday()}
            aria-label="Choose your preferred showroom visit date"
            value={fields.date}
            onChange={(event) => update("date", event.currentTarget.value)}
            className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-sm outline-none focus:border-[#35151E]"
          />
        </label>
        <label className="grid gap-1.5 text-[11px] text-[#44352F]">
          Preferred time
          <input
            required
            type="time"
            step={900}
            aria-describedby="visit-time-note"
            value={fields.time}
            onChange={(event) => update("time", event.currentTarget.value)}
            className="h-11 border-b border-[#E4D9C5] bg-transparent px-1 text-sm outline-none focus:border-[#35151E]"
          />
          <span id="visit-time-note" className="text-[10px] leading-4 text-[#81746B]">Choose a preferred time; the showroom will confirm availability.</span>
        </label>
        <label className="grid gap-1.5 text-[11px] text-[#44352F] sm:col-span-2">
          What would you like to discuss?
          <textarea
            rows={2}
            value={fields.note}
            onChange={(event) => update("note", event.currentTarget.value)}
            className="resize-y border-b border-[#E4D9C5] bg-transparent px-1 py-2 text-sm outline-none focus:border-[#35151E]"
            placeholder="Anything you would like us to prepare for your visit? (optional)"
          />
        </label>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#35151E] px-5 text-xs text-white sm:justify-self-start"
        >
          {SHOP_CONFIG.whatsapp ? "Continue to WhatsApp" : "Prepare visit request"} <CalendarDays size={15} />
        </button>
        {!SHOP_CONFIG.whatsapp && (
          <a
            href={`tel:${SHOP_CONFIG.contactPersons[0].phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex min-h-11 items-center gap-2 text-xs text-[#35151E] sm:justify-self-start"
          >
            <Phone size={14} />
            Call Sachin Wattamwar · {SHOP_CONFIG.contactPersons[0].phone}
          </a>
        )}
      </form>
      {submitted && (
        <div
          className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#E4D9C5] pt-4"
          role="status"
        >
          <p className="text-xs leading-5 text-[#44352F]">
            {SHOP_CONFIG.whatsapp
              ? "WhatsApp should open with your request. Send the message there; the showroom still needs to confirm your appointment. If no WhatsApp tab opens, copy the request text below."
              : "This request has not been sent or booked. Copy it and share it with the showroom so they can confirm availability."}
          </p>
          <button
            type="button"
            onClick={copyRequest}
            className="inline-flex items-center gap-1.5 text-[11px] text-[#35151E]"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy request"}
          </button>
        </div>
      )}
      {copyError && <p role="alert" className="mt-3 text-xs text-red-800">{copyError}</p>}
      {submitted && <label className="mt-4 grid gap-1 text-[10px] text-[#81746B]">Request text<textarea readOnly value={message()} rows={6} className="w-full border border-[#E4D9C5] bg-[#FFFEFC] p-3 text-xs leading-5 text-[#44352F]" /></label>}
    </section>
  );
}
