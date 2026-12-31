import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../data/mongodb-api";
import { formatPrice } from "../utils/formatPrice";

interface Customer { id: string; name: string; email: string; phone: string }
interface CustomerOrder { orderNumber: string; status: string; paymentStatus: string; subtotal: number; createdAt: string; items?: Array<{ name: string; quantity: number; size?: string }> }

function errorText(cause: unknown, fallback: string) {
  return cause instanceof Error ? cause.message : fallback;
}

export function AccountPage() {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fields, setFields] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);

  useEffect(() => {
    let active = true;
    async function loadAccount() {
      try {
        const result = await apiRequest<{ customer: Customer }>("/customer/session");
        if (!active) return;
        setCustomer(result.customer);
        setOrdersLoading(true);
        try {
          const orderResult = await apiRequest<{ items: CustomerOrder[] }>("/customer/orders");
          if (active) setOrders(orderResult.items);
        } catch (cause) {
          if (active) setOrdersError(errorText(cause, "Order history could not be loaded."));
        } finally {
          if (active) setOrdersLoading(false);
        }
      } catch (cause) {
        if (!active) return;
        const status = (cause as { status?: number })?.status;
        if (status !== 401) setError(errorText(cause, "Account status could not be checked."));
      } finally {
        if (active) setSessionLoading(false);
      }
    }
    void loadAccount();
    return () => { active = false; };
  }, []);

  async function loadOrders() {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const result = await apiRequest<{ items: CustomerOrder[] }>("/customer/orders");
      setOrders(result.items);
    } catch (cause) {
      setOrdersError(errorText(cause, "Order history could not be loaded."));
    } finally {
      setOrdersLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const payload = mode === "login"
        ? { email: fields.email, password: fields.password }
        : fields;
      const result = await apiRequest<{ customer: Customer }>(`/customer/${mode}`, { method: "POST", body: JSON.stringify(payload) });
      setCustomer(result.customer);
      await loadOrders();
    } catch (cause) {
      setError(errorText(cause, mode === "login" ? "Could not sign in." : "Could not create your account."));
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest("/customer/logout", { method: "POST" });
      setCustomer(null);
      setOrders([]);
      setOrdersError("");
    } catch (cause) {
      setError(errorText(cause, "Could not sign out. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-14 sm:py-16">
      <p className="text-[10px] tracking-[.18em] text-[#C6A46A]">CUSTOMER ACCOUNT</p>
      <h1 className="mt-2 font-serif text-4xl text-[#44352F]">{sessionLoading ? "Your account" : customer ? `Welcome, ${customer.name}` : mode === "login" ? "Sign in" : "Create an account"}</h1>
      {sessionLoading ? <p role="status" className="mt-5 text-sm text-[#81746B]">Checking your account…</p> : customer ? <>
        <p className="mt-2 text-xs text-[#81746B]">{customer.email}</p>
        <button type="button" disabled={busy} onClick={() => void logout()} className="mt-4 min-h-9 text-xs text-[#35151E] underline disabled:opacity-60">{busy ? "Signing out…" : "Sign out"}</button>
        {error && <p role="alert" className="mt-3 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
        <div className="mt-9 flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-serif text-2xl text-[#35151E]">Your orders</h2><p className="mt-1 text-[10px] text-[#81746B]">Order status is shown here. Contact the showroom for delivery updates.</p></div><button type="button" disabled={ordersLoading} onClick={() => void loadOrders()} className="text-[10px] text-[#35151E] underline disabled:opacity-50">Refresh orders</button></div>
        {ordersLoading ? <p role="status" className="mt-4 text-xs text-[#81746B]">Loading order history…</p> : ordersError ? <div className="mt-4 border border-red-200 bg-red-50 p-4"><p role="alert" className="text-xs text-red-800">{ordersError}</p><button type="button" onClick={() => void loadOrders()} className="mt-3 text-xs text-[#35151E] underline">Try again</button></div> : orders.length ? <div className="mt-4 divide-y divide-[#E4D9C5] border-y border-[#E4D9C5]">{orders.map((order) => <article key={order.orderNumber} className="py-4 text-xs"><div className="flex flex-wrap items-start justify-between gap-2"><div><strong className="text-[#35151E]">{order.orderNumber}</strong><p className="mt-1 text-[10px] text-[#81746B]">{new Date(order.createdAt).toLocaleDateString()}</p></div><span className="border border-[#E4D9C5] px-2 py-1 text-[10px] capitalize text-[#44352F]">{order.status} · {order.paymentStatus}</span></div>{order.items?.length ? <ul className="mt-3 space-y-1 text-[#81746B]">{order.items.map((item, index) => <li key={`${item.name}-${index}`}>{item.name} × {item.quantity}{item.size ? ` · ${item.size}` : ""}</li>)}</ul> : null}<p className="mt-3 text-right text-xs font-medium text-[#35151E]">{formatPrice(order.subtotal)}</p></article>)}</div> : <div className="mt-4 border border-[#E4D9C5] bg-[#FFFEFC] p-5"><p className="font-serif text-xl text-[#35151E]">No orders yet</p><p className="mt-1 text-xs text-[#81746B]">Order requests placed with this account will appear here.</p><Link to="/catalogue" className="mt-4 inline-block text-xs text-[#35151E] underline">Explore the collection</Link></div>}
      </> : <form onSubmit={(event) => void submit(event)} className="mt-6 grid gap-4 border border-[#E4D9C5] bg-[#FFFEFC] p-5 sm:p-6">
        {error && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
        {mode === "register" && <><label className="grid gap-1 text-[10px] text-[#44352F]">Name<input autoComplete="name" required minLength={2} value={fields.name} onChange={(event) => setFields({ ...fields, name: event.currentTarget.value })} className="min-h-11 border border-[#E4D9C5] px-3 text-xs" /></label><label className="grid gap-1 text-[10px] text-[#44352F]">Phone<input autoComplete="tel" type="tel" required minLength={7} value={fields.phone} onChange={(event) => setFields({ ...fields, phone: event.currentTarget.value })} className="min-h-11 border border-[#E4D9C5] px-3 text-xs" /></label></>}
        <label className="grid gap-1 text-[10px] text-[#44352F]">Email<input autoComplete="email" type="email" required value={fields.email} onChange={(event) => setFields({ ...fields, email: event.currentTarget.value })} className="min-h-11 border border-[#E4D9C5] px-3 text-xs" /></label>
        <label className="grid gap-1 text-[10px] text-[#44352F]">Password<input autoComplete={mode === "login" ? "current-password" : "new-password"} type="password" minLength={mode === "register" ? 12 : 1} required value={fields.password} onChange={(event) => setFields({ ...fields, password: event.currentTarget.value })} className="min-h-11 border border-[#E4D9C5] px-3 text-xs" />{mode === "register" && <small className="text-[#81746B]">Use at least 12 characters.</small>}</label>
        <button disabled={busy} aria-live="polite" className="min-h-11 bg-[#35151E] text-xs text-white disabled:opacity-60">{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
        <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} className="min-h-9 text-xs text-[#35151E] underline">{mode === "login" ? "Create an account" : "Already registered? Sign in"}</button>
      </form>}
      {!sessionLoading && !customer && error && (error.includes("backend") || error.includes("MongoDB")) && <p role="status" className="mt-3 text-[10px] text-[#81746B]">You can still try signing in or creating an account once the store service is available.</p>}
    </main>
  );
}
