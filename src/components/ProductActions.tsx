import { ArrowUpRight, BookOpen, MonitorPlay, ShoppingCart } from "lucide-react";
import { isSafeLink, productPurchase, PRODUCT_STATUS_LABELS, type Product } from "../lib/products";

const primary =
  "inline-flex items-center gap-2.5 px-6 py-3.5 bg-white text-black hover:bg-purple-500 hover:text-white font-bold text-xs tracking-wider uppercase transition-all duration-300 cursor-pointer";
const secondary =
  "inline-flex items-center gap-2.5 px-6 py-3.5 border border-white/20 bg-white/5 hover:bg-white hover:text-black text-white font-bold text-xs tracking-wider uppercase transition-all duration-300 cursor-pointer";

/** Demo / docs / buy buttons for a product, driven entirely by the admin-managed fields. */
export function ProductActions({ product, onOpenContact }: Readonly<{ product: Product; onOpenContact: () => void }>) {
  const purchase = productPurchase(product);
  const demoUrl = product.demoUrl && isSafeLink(product.demoUrl) ? product.demoUrl.trim() : "";
  const docsUrl = product.docsUrl && isSafeLink(product.docsUrl) ? product.docsUrl.trim() : "";
  const isExternal = (url: string) => /^https?:\/\//i.test(url);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {purchase?.kind === "paypal" ? (
        <a href={purchase.url} target="_blank" rel="noopener noreferrer" className={primary}>
          <ShoppingCart className="h-4 w-4" />
          <span>{product.buyLabel || "Buy now"}</span>
          {product.priceLabel ? <span className="font-mono font-normal opacity-70">· {product.priceLabel}</span> : null}
        </a>
      ) : null}
      {purchase?.kind === "contact" ? (
        <button type="button" onClick={onOpenContact} className={primary}>
          <span>{product.buyLabel || "Get in touch"}</span>
          {product.priceLabel ? <span className="font-mono font-normal opacity-70">· {product.priceLabel}</span> : null}
        </button>
      ) : null}
      {demoUrl ? (
        <a
          href={demoUrl}
          {...(isExternal(demoUrl) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={purchase ? secondary : primary}
        >
          <MonitorPlay className="h-4 w-4" />
          <span>{product.demoLabel || "Try the demo"}</span>
          {isExternal(demoUrl) ? <ArrowUpRight className="h-4 w-4" /> : null}
        </a>
      ) : null}
      {docsUrl ? (
        <a href={docsUrl} {...(isExternal(docsUrl) ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={secondary}>
          <BookOpen className="h-4 w-4" />
          <span>Documentation</span>
        </a>
      ) : null}
      {product.status === "coming-soon" ? (
        <span className="px-3 py-2 border border-white/10 font-mono text-xs uppercase tracking-widest text-zinc-400">{PRODUCT_STATUS_LABELS[product.status]}</span>
      ) : null}
    </div>
  );
}
