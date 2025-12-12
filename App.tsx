import { useEffect, useMemo, useState } from "react";
import {
  CrossmintProvider,
  CrossmintCheckoutProvider,
  CrossmintHostedCheckout,
  useCrossmintCheckout,
} from "@crossmint/client-sdk-react-ui";

function useQuery() {
  return useMemo(() => new URLSearchParams(window.location.search), []);
}

function isAllowedReturnUrl(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== "https:") return false;
    const allowedHosts = new Set([
      "toiaf.com",
      "www.toiaf.com",
      "topnotch.toiaf.com",
      "npntoi.com",
      "www.npntoi.com",
    ]);
    return allowedHosts.has(u.hostname);
  } catch {
    return false;
  }
}

function CheckoutInner(props: {
  collectionId: string;
  templateId: string;
  totalPrice: string;
  brand?: string;
  durationDays?: number;
  returnUrl?: string;
  preferredChain?: "ethereum" | "polygon" | "solana";
}) {
  const { order } = useCrossmintCheckout();
  const [didRedirect, setDidRedirect] = useState(false);

  useEffect(() => {
    if (!order || didRedirect) return;
    if (order.phase === "completed" && props.returnUrl && isAllowedReturnUrl(props.returnUrl)) {
      setDidRedirect(true);
      window.location.href = props.returnUrl;
    }
  }, [order, didRedirect, props.returnUrl]);

  const collectionLocator = `crossmint:${props.collectionId}:${props.templateId}`;

  return (
    <CrossmintHostedCheckout
      lineItems={{
        collectionLocator,
        callData: {
          quantity: 1,
          totalPrice: props.totalPrice,
          // ✅ make templateId explicit so your webhook/worker can read it deterministically
          templateId: props.templateId,
          ...(props.brand ? { brand: props.brand } : {}),
          ...(typeof props.durationDays === "number" && props.durationDays > 0 ? { durationDays: props.durationDays } : {}),
        },
      }}
      appearance={{
        display: "popup",
        overlay: { enabled: true },
        theme: { button: "dark", checkout: "dark" },
      }}
      payment={{
        crypto: { enabled: true, ...(props.preferredChain ? { defaultChain: props.preferredChain } : {}) },
        fiat: { enabled: true, defaultCurrency: "usd" },
      }}
      locale="en-US"
    />
  );
}

export default function App() {
  const q = useQuery();

  const templateId = (q.get("template_id") || q.get("templateId") || "").trim();
  const collectionId =
    (q.get("collection_id") || "").trim() ||
    (import.meta.env.VITE_CROSSMINT_COLLECTION_ID as string | undefined) ||
    // Fallback to your production collection id (safe to hardcode; API key is still env-only)
    "9c62e572-fb51-4d0a-94bc-084aa318fe4e";

  const clientApiKey = (import.meta.env.VITE_CROSSMINT_CLIENT_API_KEY as string | undefined) || "";
  const returnUrl = (q.get("return") || q.get("return_url") || "").trim();
  const totalPrice =
    (q.get("total_price") || "").trim() ||
    (import.meta.env.VITE_DEFAULT_TOTAL_PRICE as string | undefined) ||
    "0.001";

  const brand = (q.get("brand") || "").trim();
  const durationDays = Number((q.get("duration_days") || q.get("durationDays") || "").trim() || "0") || 0;

  const preferredChain = ((import.meta.env.VITE_DEFAULT_CHAIN as string | undefined) || "").trim() as
    | "ethereum"
    | "polygon"
    | "solana"
    | "";

  const missing: string[] = [];
  if (!clientApiKey) missing.push("VITE_CROSSMINT_CLIENT_API_KEY");
  if (!collectionId) missing.push("VITE_CROSSMINT_COLLECTION_ID (or ?collection_id=)");
  if (!templateId) missing.push("template_id (in the URL)");

  return (
    <div className="container">
      <div className="card">
        <div className="header">
          <div>
            <h1 className="h1">TOIAF Checkout Bridge</h1>
            <p className="small">Cloudflare Pages + Crossmint Hosted Checkout</p>
          </div>
        </div>

        <div className="kv">
          <b>template_id</b>
          <div className="code">{templateId || "—"}</div>

          <b>collection</b>
          <div className="code">{collectionId || "—"}</div>

          <b>return</b>
          <div className="code">{returnUrl || "—"}</div>
        </div>

        {missing.length > 0 ? (
          <div className="notice error">
            <div><b>Missing config:</b></div>
            <ul>
              {missing.map((m) => (
                <li key={m} className="code">{m}</li>
              ))}
            </ul>
            <div className="small">
              Example URL:
              <div className="code">
                ?template_id=YOUR_TEMPLATE_ID&return=https%3A%2F%2Ftoiaf.com%2Flibrary%2Fhoneypot%2F
              </div>
            </div>
          </div>
        ) : (
          <CrossmintProvider apiKey={clientApiKey}>
            <CrossmintCheckoutProvider>
              <CheckoutInner
                collectionId={collectionId}
                templateId={templateId}
                totalPrice={totalPrice}
                brand={brand || undefined}
                durationDays={durationDays || undefined}
                returnUrl={returnUrl || undefined}
                preferredChain={preferredChain || undefined}
              />
            </CrossmintCheckoutProvider>
          </CrossmintProvider>
        )}

        <div className="footer">
          Tip: keep Woo products as “External/Affiliate” and set the button URL to this bridge with the right template_id.
        </div>
      </div>
    </div>
  );
}
