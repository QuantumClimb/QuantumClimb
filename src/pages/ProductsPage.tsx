import { Reveal } from "../components/Reveal";
import { TechCanvas } from "../components/TechCanvas";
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

      {/* Hero Section with Futuristic AI Control Room Background */}
      <section data-theme="dark" className="relative border-b border-white/10 overflow-hidden bg-black group z-10 pt-28 sm:pt-36">
        {/* Background Banner Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 scale-105 group-hover:scale-100"
          style={{ backgroundImage: "url('/images/products/products-futuristic-ai-control-room.png')" }}
        />
        {/* Refined Layered Overlay System for Enhanced Background Visibility */}
        {/* Layer 1: Lighter overall vertical gradient allowing screen details to shine through */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-zinc-950/35 to-black/80" />
        {/* Layer 2: Targeted dark radial backdrop behind text area for maximum headline contrast without darkening the entire image */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left_center,_var(--tw-gradient-stops))] from-black/85 via-black/50 to-transparent" />
        {/* Layer 3: Subtle graphite & soft purple visual tint */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-950/20 via-transparent to-zinc-950/20 pointer-events-none" />

        {/* Hero Content Container */}
        <div className="relative z-10 px-6 sm:px-10 lg:px-12 py-20 sm:py-28 lg:py-36 max-w-7xl mx-auto">
          <Reveal type="fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-black/60 border border-purple-500/30 backdrop-blur-md text-purple-400 text-xs font-mono tracking-widest uppercase mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
              QUANTUM CLIMB / OUR WORK
            </div>
          </Reveal>

          <Reveal type="fade-up" delay={0.1}>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white uppercase max-w-4xl leading-[1.05] mb-8">
              SITES AND APPS <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-300 to-purple-400">
                WE HAVE BUILT.
              </span>
            </h1>
          </Reveal>

          <Reveal type="fade-up" delay={0.2}>
            <p className="text-lg sm:text-xl text-zinc-300 max-w-2xl leading-relaxed mb-6 font-light drop-shadow-sm">
              Websites we have delivered and apps we are building.
            </p>
            <div className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
              Built by Quantum Climb
            </div>
          </Reveal>
        </div>
      </section>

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
