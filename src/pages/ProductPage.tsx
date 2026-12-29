import { ArrowLeft } from "lucide-react";
import { MediaHero, heroTitleClass } from "../components/MediaHero";
import { Reveal } from "../components/Reveal";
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
      <MediaHero media={product.image ? <img src={product.image} alt="" className="w-full h-full object-cover" /> : null}>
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
        <h1 className={heroTitleClass}>{product.name}</h1>
        {product.headline ? <p className="text-lg font-semibold text-zinc-100 uppercase tracking-tight">{product.headline}</p> : null}
        {product.tagline ? <p className="text-base text-zinc-400 font-light leading-relaxed">{product.tagline}</p> : null}
        <ProductActions product={product} onOpenContact={onOpenContactModal} />
      </MediaHero>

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
