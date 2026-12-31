import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { FormEvent } from "react";
import type { Product } from "../types";
import { ProductImage } from "../components/ProductImage";
import { apiRequest } from "../data/mongodb-api";
import { formatPrice } from "../utils/formatPrice";

export interface CartLine { productId: string; quantity: number; size: string }

export function CartPage({ products, cart, setCart }: { products: Product[]; cart: CartLine[]; setCart: (items: CartLine[]) => void }) {
  const [form, setForm] = useState({ customerName: "", email: "", phone: "", address: "", customerNote: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const [order, setOrder] = useState<{ orderNumber: string; status: string; paymentStatus: string; subtotal: number } | null>(null);
  const lines = cart.map((line) => ({ ...line, product: products.find((product) => product.id === line.productId) })).filter((line): line is CartLine & { product: Product } => Boolean(line.product));
  const total = lines.reduce((sum, line) => sum + (line.product.discountPrice ?? line.product.price ?? 0) * line.quantity, 0);

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !lines.length) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest<{ order: { orderNumber: string; status: string; paymentStatus: string; subtotal: number } }>("/orders", {
        method: "POST",
        body: JSON.stringify({ ...form, items: lines.map(({ productId, quantity, size }) => ({ productId, quantity, size })) }),
      });
      setOrder(result.order);
      setCart([]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not submit your order.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (order) return (
    <main className="mx-auto max-w-2xl px-5 py-20 text-center">
      <p className="text-[10px] tracking-[.2em] text-[#C6A46A]">ORDER RECEIVED</p>
      <h1 className="mt-3 font-serif text-4xl text-[#44352F]">Thank you</h1>
      <p className="mt-4 text-sm leading-6 text-[#81746B]">Order {order.orderNumber} is pending showroom confirmation. Payment has not been taken; the total is subject to final availability and price confirmation.</p>
      <p className="mt-4 text-sm">Current estimate: {formatPrice(order.subtotal)}</p>
      <Link to="/catalogue" className="mt-7 inline-flex min-h-11 items-center bg-[#35151E] px-6 text-xs text-white">Continue browsing</Link>
    </main>
  );

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-10 sm:px-7 sm:py-14 lg:px-12">
      <p className="text-[10px] tracking-[.18em] text-[#C6A46A]">WATTAMWAR JEWELLERS</p>
      <h1 className="mt-2 font-serif text-4xl text-[#44352F] sm:text-5xl">Your bag</h1>
      {lines.length ? (
        <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <section aria-label="Items in your bag" className="divide-y divide-[#E4D9C5] border-y border-[#E4D9C5]">
            {lines.map((line) => {
              const unitPrice = line.product.discountPrice ?? line.product.price ?? 0;
              return (
                <article key={`${line.productId}:${line.size}`} className="grid grid-cols-[76px_minmax(0,1fr)] gap-x-4 gap-y-3 py-4 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:items-center sm:gap-5">
                  <Link to={`/product/${line.product.id}`} aria-label={`View ${line.product.name}`} className="row-span-2 sm:row-span-1">
                    <ProductImage src={line.product.image} alt={line.product.name} className="aspect-square w-full border border-[#E4D9C5] bg-[#F7F3EB]" imageClassName="size-full object-contain p-2" />
                  </Link>
                  <div className="min-w-0 self-center">
                    <Link to={`/product/${line.product.id}`} className="font-serif text-lg leading-tight text-[#35151E] hover:text-[#81746B]">{line.product.name}</Link>
                    <p className="mt-1 text-[10px] text-[#81746B]">Code {line.product.code}{line.size ? ` · Size ${line.size}` : ""}</p>
                    <p className="mt-2 text-xs text-[#44352F]">{formatPrice(unitPrice, line.product.currency)} <span className="text-[#81746B]">each</span></p>
                  </div>
                  <div className="col-start-2 flex items-center justify-between gap-3 sm:col-start-3 sm:flex-col sm:items-end sm:justify-center">
                    <label className="flex items-center gap-2 text-[10px] text-[#81746B]">
                      Qty
                      <select aria-label={`Quantity for ${line.product.name}`} value={line.quantity} onChange={(event) => setCart(cart.map((item) => item.productId === line.productId && item.size === line.size ? { ...item, quantity: Number(event.currentTarget.value) } : item))} className="min-h-10 border border-[#E4D9C5] bg-[#F7F3EB] px-2 text-xs text-[#44352F]">
                        {Array.from({ length: Math.max(1, Math.min(20, line.product.stockQuantity ?? 1)) }, (_, index) => index + 1).map((quantity) => <option key={quantity} value={quantity}>{quantity}</option>)}
                      </select>
                    </label>
                    <p className="text-xs font-medium text-[#35151E]">{formatPrice(unitPrice * line.quantity, line.product.currency)}</p>
                    <button type="button" aria-label={`Remove ${line.product.name} from bag`} onClick={() => setCart(cart.filter((item) => !(item.productId === line.productId && item.size === line.size)))} className="text-[10px] text-[#81746B] underline decoration-[#C6A46A] underline-offset-4 hover:text-[#35151E]">Remove</button>
                  </div>
                </article>
              );
            })}
          </section>

          <form onSubmit={(event) => void checkout(event)} className="h-fit border border-[#E4D9C5] bg-[#F7F3EB] p-5 sm:p-6 lg:sticky lg:top-36">
            <h2 className="font-serif text-2xl text-[#35151E]">Order details</h2>
            <div className="mt-4 flex items-baseline justify-between border-y border-[#E4D9C5] py-4 text-sm"><span className="text-[#81746B]">Estimated subtotal</span><strong className="text-[#35151E]">{formatPrice(total)}</strong></div>
            <p className="py-3 text-[10px] leading-5 text-[#81746B]">This submits an unpaid order request. The showroom confirms stock and final pricing; no payment is collected online.</p>
            {Object.entries({ customerName: "Full name", email: "Email", phone: "Phone", address: "Delivery or contact address" }).map(([key, label]) => (
              <label key={key} className="mt-3 grid gap-1 text-[10px] text-[#44352F]">{label}<input required type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} autoComplete={key === "customerName" ? "name" : key === "email" ? "email" : key === "phone" ? "tel" : "street-address"} value={form[key as keyof typeof form]} onChange={(event) => setForm({ ...form, [key]: event.currentTarget.value })} className="min-h-11 border border-[#E4D9C5] bg-[#FFFEFC] px-3 text-xs focus:border-[#C6A46A]" /></label>
            ))}
            <label className="mt-3 grid gap-1 text-[10px] text-[#44352F]">Note<textarea value={form.customerNote} onChange={(event) => setForm({ ...form, customerNote: event.currentTarget.value })} className="min-h-20 border border-[#E4D9C5] bg-[#FFFEFC] p-3 text-xs" /></label>
            {error && <p role="alert" className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">{error}</p>}
            <button disabled={busy} aria-live="polite" className="mt-5 min-h-12 w-full bg-[#35151E] px-4 text-xs font-medium text-white disabled:cursor-wait disabled:opacity-60">{busy ? "Submitting order request…" : "Submit order request"}</button>
          </form>
        </div>
      ) : (
        <div className="mt-8 border border-[#E4D9C5] bg-[#FFFEFC] px-6 py-12 text-center sm:py-16">
          <p className="font-serif text-2xl text-[#35151E]">Your bag is empty</p>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#81746B]">Explore the collection and save the pieces you would like to ask us about.</p>
          <Link to="/catalogue" className="mt-5 inline-flex min-h-11 items-center bg-[#35151E] px-6 text-xs text-white">Explore the collection</Link>
        </div>
      )}
    </main>
  );
}
