import { Reveal } from "../components/Reveal";
import { MediaHero, heroTitleClass } from "../components/MediaHero";
import { ArrowRight } from "lucide-react";
import { FinalCTA } from "../sections/ClosureSections";
import { ProductActions } from "../components/ProductActions";
import { PRODUCT_STATUS_LABELS, type Product } from "../lib/products";
import type { ReactNode } from "react";

type ProductsPageProps = Readonly<{
  /** null while loading. Only enabled products are shown. */
  products: Product[] | null;
  onOpenProduct: (slug: string) => void;
  onOpenContactModal: () => void;
  onNavigateQFnB: () => void;
  onNavigateAudioPlugins: () => void;
  onNavigateQTransition: () => void;
  /** The websites section, shown above the apps. */
  websites?: ReactNode;
}>;

export function ProductsPage({
  products,
  onOpenProduct,
  onOpenContactModal,
  onNavigateQFnB,
  onNavigateAudioPlugins,
  onNavigateQTransition,
  websites,
}: ProductsPageProps) {
  const visible = (products ?? []).filter((product) => product.enabled);

  return (
    <div className="bg-[var(--bg-primary)] min-h-screen">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.03]">
        <div 
          className="absolute inset-0" 
          style={{ 
            backgroundImage: "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)", 
            backgroundSize: "40px 40px" 
          }} 
        />
      </div>

      <MediaHero media={<img src="/images/products/products-futuristic-ai-control-room.png" alt="" className="w-full h-full object-cover" />}>
        <span className="block text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-purple-400">QUANTUM CLIMB / OUR WORK</span>
        <h1 className={heroTitleClass}>
          Sites and apps <span className="text-zinc-500 italic font-serif">we have built.</span>
        </h1>
        <p className="text-base text-zinc-400 leading-relaxed font-light">Websites we have delivered and apps we are building.</p>
      </MediaHero>

      {websites}

      <section className="px-6 sm:px-10 lg:px-12 py-16 sm:py-24 max-w-7xl mx-auto z-10 relative">
        {products === null ? (
          <div className="min-h-[40vh]" aria-busy="true" />
        ) : visible.length === 0 ? (
          <p className="text-center text-zinc-500 font-mono text-sm uppercase tracking-widest">New products are on the way.</p>
        ) : (
          <div className="flex flex-col gap-20 sm:gap-32">
            {visible.map((product, index) => {
              const open = () => {
                if (product.detailPage === "q-fnb") onNavigateQFnB();
                else if (product.detailPage === "audio-plugins") onNavigateAudioPlugins();
                else if (product.detailPage === "q-transition") onNavigateQTransition();
                else onOpenProduct(product.slug);
              };
              const imageFirst = index % 2 === 1;
              const hasPrice = product.purchaseType !== "none" && product.status !== "coming-soon";
              return (
                <Reveal key={product.id ?? product.slug} type="fade-up">
                  <div className="relative border border-white/10 bg-gradient-to-b from-zinc-950/80 to-black p-6 sm:p-10 lg:p-14 group hover:border-purple-500/40 transition-all duration-500 overflow-hidden">
                    {product.featured ? <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-600 via-indigo-500 to-transparent opacity-80" /> : null}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                      {product.image ? (
                        <div className={`lg:col-span-5 order-first ${imageFirst ? "lg:order-first" : "lg:order-last"}`}>
                          <div className="relative border border-white/10 bg-zinc-950 overflow-hidden">
                            <img src={product.image} alt={`${product.name} preview`} loading="lazy" className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-700" />
                            {product.tags.length > 0 ? (
                              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-zinc-300">
                                <span className="px-2 py-0.5 bg-black/80 border border-white/10">{product.tags[0]}</span>
                                {product.tags[1] ? <span className="px-2 py-0.5 bg-black/80 text-purple-400">{product.tags[1]}</span> : null}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      ) : null}

                      <div className={product.image ? "lg:col-span-7" : "lg:col-span-12"}>
                        <div className="flex flex-wrap items-center gap-3 mb-5">
                          {product.badge ? (
                            <span className="px-2.5 py-1 bg-purple-500/20 text-purple-300 font-mono text-xs font-semibold tracking-wider uppercase border border-purple-500/30">{product.badge}</span>
                          ) : product.category ? (
                            <span className="px-2.5 py-1 bg-zinc-800 text-zinc-300 font-mono text-xs uppercase tracking-wider border border-white/10">{product.category}</span>
                          ) : null}
                          {product.status !== "available" ? (
                            <span className="px-2.5 py-1 border border-amber-400/30 bg-amber-400/10 text-amber-300 font-mono text-xs uppercase tracking-wider">{PRODUCT_STATUS_LABELS[product.status]}</span>
                          ) : null}
                          {product.kicker ? <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">{product.kicker}</span> : null}
                        </div>

                        <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight uppercase mb-4">{product.name}</h2>
                        {product.headline ? (
                          <div className="text-lg sm:text-2xl font-bold text-zinc-100 tracking-tight uppercase leading-snug mb-5">{product.headline}</div>
                        ) : null}
                        {product.tagline ? <p className="text-zinc-400 text-base sm:text-lg leading-relaxed mb-8 font-light max-w-xl">{product.tagline}</p> : null}

                        {product.features.length > 0 ? (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
                            {product.features.map((feature) => (
                              <div key={feature.title} className="p-3 bg-zinc-900/60 border border-white/5">
                                <div className="text-[11px] font-bold text-white tracking-wider">{feature.title}</div>
                                {feature.text ? <p className="text-[11px] text-zinc-500 font-mono mt-1">{feature.text}</p> : null}
                              </div>
                            ))}
                          </div>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={open}
                            className="inline-flex items-center gap-3 px-8 py-4 bg-white text-black hover:bg-purple-500 hover:text-white font-bold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer"
                          >
                            <span>Explore {product.name}</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          {product.demoUrl || hasPrice ? <ProductActions product={{ ...product, docsUrl: "" }} onOpenContact={onOpenContactModal} /> : null}
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>

            {/* Closure CTA */}
      <FinalCTA onContactClick={onOpenContactModal} />
    </div>
  );
}
