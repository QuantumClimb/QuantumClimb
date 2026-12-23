import { ArrowLeft } from "lucide-react";
import { Reveal } from "../components/Reveal";
import { TechCanvas } from "../components/TechCanvas";
import { ProductActions } from "../components/ProductActions";
import { FinalCTA } from "../sections/ClosureSections";
import { PRODUCT_STATUS_LABELS, type Product } from "../lib/products";

type ProductPageProps = Readonly<{
  product: Product;
  onOpenContactModal: () => void;
  onBackToProducts: () => void;
}>;

/** Standard page for any product that does not have a hand-built page. Fully driven by the admin. */
export function ProductPage({ product, onOpenContactModal, onBackToProducts }: ProductPageProps) {
  return (
    <div className="relative overflow-x-hidden bg-[var(--bg-primary)] text-zinc-300">
      <section data-theme="dark" className="relative min-h-[60vh] flex items-end overflow-hidden border-b border-white/5 bg-black pt-28 pb-14">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black z-10" />
          {product.image ? <img src={product.image} alt="" className="w-full h-full object-cover opacity-30" /> : null}
          <TechCanvas />
        </div>
        <div className="container mx-auto px-6 relative z-20">
          <div className="max-w-5xl space-y-6">
            <button
              onClick={onBackToProducts}
              className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-zinc-400 hover:text-white uppercase transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> PRODUCTS
            </button>
            <div className="flex flex-wrap items-center gap-3">
              {product.badge || product.category ? (
                <span className="inline-block px-3 py-1 bg-purple-600/10 border border-purple-600/20 text-purple-400 text-[10px] font-mono uppercase tracking-[0.3em] font-bold">
                  {product.badge || product.category}
                </span>
              ) : null}
              {product.status !== "available" ? (
                <span className="px-3 py-1 border border-amber-400/30 bg-amber-400/10 text-amber-300 text-[10px] font-mono uppercase tracking-[0.3em]">{PRODUCT_STATUS_LABELS[product.status]}</span>
              ) : null}
            </div>
            <h1 className="text-5xl sm:text-7xl lg:text-[96px] font-medium tracking-tighter text-white leading-[0.9] uppercase">{product.name}</h1>
            {product.headline ? <p className="text-xl sm:text-2xl font-semibold text-zinc-100 uppercase tracking-tight max-w-3xl">{product.headline}</p> : null}
            {product.tagline ? <p className="text-lg text-zinc-300 font-light max-w-2xl leading-relaxed">{product.tagline}</p> : null}
            <ProductActions product={product} onOpenContact={onOpenContactModal} />
          </div>
        </div>
      </section>

      {product.description.length > 0 || product.facts.length > 0 ? (
        <section className="container mx-auto px-6 py-16 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal type="fade-up">
              <div className="lg:col-span-8 space-y-5 text-base sm:text-lg font-light leading-relaxed text-zinc-300">
                {product.description.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </Reveal>
            {product.facts.length > 0 ? (
              <dl className="lg:col-span-4 border border-white/10 bg-zinc-950/60 divide-y divide-white/5 self-start">
                {product.facts.map((fact) => (
                  <div key={fact.label} className="flex justify-between gap-4 px-5 py-3 text-sm">
                    <dt className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">{fact.label}</dt>
                    <dd className="text-right text-white">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </section>
      ) : null}

      {product.features.length > 0 ? (
        <section className="container mx-auto px-6 pb-16 sm:pb-24">
          <h2 className="mb-8 text-2xl font-medium uppercase tracking-tight text-white">What it does</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {product.features.map((feature) => (
              <div key={feature.title} className="border border-white/10 bg-zinc-950/60 p-5">
                <div className="text-sm font-bold uppercase tracking-wider text-white">{feature.title}</div>
                {feature.text ? <p className="mt-2 text-sm font-light leading-relaxed text-zinc-400">{feature.text}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {product.gallery.length > 0 ? (
        <section className="container mx-auto px-6 pb-16 sm:pb-24">
          <div className="grid gap-4 sm:grid-cols-2">
            {product.gallery.map((url, index) => (
              <img key={url + index} src={url} alt={`${product.name} screenshot ${index + 1}`} loading="lazy" className="w-full border border-white/10 object-cover" />
            ))}
          </div>
        </section>
      ) : null}

      <FinalCTA onContactClick={onOpenContactModal} />
    </div>
  );
}
