import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, ChevronDown, ChevronRight, ArrowRight } from "lucide-react";
import { ContactModal } from "./ContactModal";
import { ThemeToggle } from "./ThemeToggle";
import { WhatsAppWidget } from "./WhatsAppWidget";
import { Footer } from "../sections/ClosureSections";
import { HomePage } from "../pages/HomePage";
import { ServicesPage } from "../pages/ServicesPage";
import { AudioSoftwarePage } from "../pages/AudioSoftwarePage";
import { AIDubbingPage } from "../pages/AIDubbingPage";
import { AIVideoPage } from "../pages/AIVideoPage";
import { AIProjectPage } from "../pages/AIProjectPage";
import { getAIProject, getAIProjectSlugFromLocation } from "../lib/aiProjects";
import { WebDevPage } from "../pages/WebDevPage";
import { AudioPluginsPage } from "../pages/AudioPluginsPage";
import { HealthcareDigitalGrowthPage } from "../pages/HealthcareDigitalGrowthPage";
import { SocialMediaMarketingPage } from "../pages/SocialMediaMarketingPage";
import { ProductsPage } from "../pages/ProductsPage";
import { ProductPage } from "../pages/ProductPage";
import { CaseStudyPage } from "../pages/CaseStudyPage";
import { getCaseStudy, getCaseStudySlugFromLocation, type CaseStudy } from "../lib/caseStudies";
import { getProduct, getProductSlugFromLocation, type Product } from "../lib/products";
import { QFnBPage } from "../pages/QFnBPage";
import { QFnBDemoPage, type QFnBDemoSubmissionData } from "../pages/QFnBDemoPage";
import { QTransitionPage } from "../pages/QTransitionPage";
import { ContactPage } from "../pages/ContactPage";
import {
  PrivacyPolicy,
  TermsOfService,
  CookiePolicy,
} from "../sections/LegalSections";
import {
  ImageGallerySection,
  MusicPlayerSection,
  PortfolioFooter,
  VideoGallerySection,
  WebsiteLinksSection,
} from "../sections/PortfolioSections";
import {
  AdminDashboardSection,
  type EditableFeaturedItem,
  type EditablePortfolioItem,
  type EditableSiteVideo,
} from "../sections/AdminSections";
import type { FeaturedItem, PortfolioItem, SiteVideo } from "../lib/supabase";
import type { AIProject } from "../lib/aiProjects";

type AppShellProps = Readonly<{
  currentPage: "home" | "services" | "ai-dubbing" | "ai-video" | "ai-project" | "product" | "case-study" | "web-dev" | "audio-software" | "audio-plugins" | "healthcare" | "social-media" | "products" | "q-fnb" | "q-fnb-demo" | "q-transition" | "portfolio" | "admin" | "privacy" | "terms" | "cookies" | "contact";
  isScrolled: boolean;
  isContactModalOpen: boolean;
  isAdmin: boolean;
  isSupabaseConfigured: boolean;
  isPortfolioLoading: boolean;
  portfolioItems: PortfolioItem[];
  siteVideos: SiteVideo[];
  featuredItems: FeaturedItem[];
  /** null while loading */
  aiProjects: AIProject[] | null;
  products: Product[] | null;
  caseStudies: CaseStudy[] | null;
  onSaveCaseStudy: (study: CaseStudy) => Promise<string>;
  onDeleteCaseStudy: (id: string) => Promise<string>;
  onSaveProduct: (product: Product) => Promise<string>;
  onDeleteProduct: (id: string) => Promise<string>;
  userEmail?: string;
  onOpenContactModal: () => void;
  onCloseContactModal: () => void;
  onNavigateHome: () => void;
  onNavigateServices?: () => void;
  onNavigateAIDubbing: () => void;
  onNavigateAIVideo: () => void;
  onNavigateWebDev: () => void;
  onNavigateAudioSoftware?: () => void;
  onNavigateAudioPlugins?: () => void;
  onNavigateHealthcare?: () => void;
  onNavigateSocialMedia?: () => void;
  onNavigateProducts?: () => void;
  onNavigateQFnB?: () => void;
  onNavigateQFnBDemo?: () => void;
  onNavigateQTransition?: () => void;
  onNavigatePortfolio: () => void;
  onNavigateAdmin: () => void;
  onNavigatePage?: (page: string, params?: Record<string, string>) => void;
  onNavigatePrivacy: () => void;
  onNavigateTerms: () => void;
  onNavigateCookies: () => void;
  onNavigateContact: () => void;
  onNavigateContactWithServices?: (services: string[]) => void;
  contactPresetServices?: string[];
  onSignIn: (email: string, password: string) => Promise<string>;
  onSignOut: () => Promise<void>;
  onClaimAdmin: () => Promise<string>;
  onSaveItem: (item: EditablePortfolioItem) => Promise<string>;
  onDeleteItem: (id: string) => Promise<string>;
  onTogglePublished: (item: PortfolioItem) => Promise<string>;
  onUploadFile: (
    file: File,
    contentType: PortfolioItem["content_type"],
    variant: "media" | "thumbnail" | "logo",
    onProgress?: (progress: number) => void,
  ) => Promise<string>;
  onSaveSiteVideo: (video: EditableSiteVideo) => Promise<string>;
  onDeleteSiteVideo: (id: string) => Promise<string>;
  onSaveAIProject: (project: AIProject) => Promise<string>;
  onDeleteAIProject: (id: string) => Promise<string>;
  onSaveFeaturedItem: (item: EditableFeaturedItem) => Promise<string>;
  onAddFeaturedItem: (itemType: FeaturedItem["item_type"], itemId: string) => Promise<string>;
  onDeleteFeaturedItem: (id: string) => Promise<string>;
  onUploadSiteVideo: (
    file: File,
    section: string,
    variant: "video" | "thumbnail",
    onProgress?: (progress: number) => void,
  ) => Promise<string>;
  onSubmitInquiry: (data: any) => Promise<void>;
  onSubmitQFnBDemoRequest?: (data: QFnBDemoSubmissionData) => Promise<void>;
}>;

export function AppShell({
  currentPage,
  isScrolled,
  isContactModalOpen,
  isAdmin,
  isSupabaseConfigured,
  isPortfolioLoading,
  portfolioItems,
  siteVideos,
  featuredItems,
  aiProjects,
  products,
  caseStudies,
  onSaveCaseStudy,
  onDeleteCaseStudy,
  onSaveProduct,
  onDeleteProduct,
  userEmail,
  onOpenContactModal,
  onCloseContactModal,
  onNavigateHome,
  onNavigateServices,
  onNavigateAIDubbing,
  onNavigateAIVideo,
  onNavigateWebDev,
  onNavigateAudioSoftware,
  onNavigateAudioPlugins,
  onNavigateHealthcare,
  onNavigateSocialMedia,
  onNavigateProducts,
  onNavigateQFnB,
  onNavigateQFnBDemo,
  onNavigateQTransition,
  onNavigatePortfolio,
  onNavigateAdmin,
  onNavigatePage,
  onNavigatePrivacy,
  onNavigateTerms,
  onNavigateCookies,
  onNavigateContact,
  onNavigateContactWithServices,
  contactPresetServices,
  onSignIn,
  onSignOut,
  onClaimAdmin,
  onSaveItem,
  onDeleteItem,
  onTogglePublished,
  onUploadFile,
  onSaveSiteVideo,
  onDeleteSiteVideo,
  onSaveAIProject,
  onDeleteAIProject,
  onSaveFeaturedItem,
  onAddFeaturedItem,
  onDeleteFeaturedItem,
  onUploadSiteVideo,
  onSubmitInquiry,
  onSubmitQFnBDemoRequest,
}: AppShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);
  const [isMobileServicesOpen, setIsMobileServicesOpen] = useState(false);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const isPortfolioPage = currentPage === "portfolio";
  const isAdminPage = currentPage === "admin";
  const isServicesPage = currentPage === "services";
  const isAudioSoftwarePage = currentPage === "audio-software";
  const isAIDubbingPage = currentPage === "ai-dubbing";
  const aiProject = currentPage === "ai-project" ? getAIProject(getAIProjectSlugFromLocation(), aiProjects ?? []) : undefined;
  const isAIProjectPage = Boolean(aiProject);
  const isAIVideoPage = currentPage === "ai-video";
  const isWebDevPage = currentPage === "web-dev";
  const isAudioPluginsPage = currentPage === "audio-plugins";
  const isHealthcarePage = currentPage === "healthcare";
  const isSocialMediaPage = currentPage === "social-media";
  const product = currentPage === "product" ? getProduct(getProductSlugFromLocation(), products ?? []) : undefined;
  const caseStudy = currentPage === "case-study" ? getCaseStudy(getCaseStudySlugFromLocation(), caseStudies ?? []) : undefined;
  const isProductsPage = currentPage === "products" || currentPage === "product" || currentPage === "q-fnb" || currentPage === "q-fnb-demo" || currentPage === "q-transition";
  const isQFnBPage = currentPage === "q-fnb";
  const isQFnBDemoPage = currentPage === "q-fnb-demo";
  const isQTransitionPage = currentPage === "q-transition";
  const isContactPage = currentPage === "contact";
  const isLegalPage = ["privacy", "terms", "cookies"].includes(currentPage);
  const isAnyServiceActive = isServicesPage || isAIDubbingPage || isAIVideoPage || isAIProjectPage || isWebDevPage || Boolean(caseStudy) || isAudioSoftwarePage || isHealthcarePage || isSocialMediaPage;

  // Single source for the Services menu — rendered by both the desktop dropdown
  // and the mobile accordion so the two lists cannot drift apart.
  const serviceNavItems = [
    { id: "ai-dubbing", label: "AI Dubbing & Localization", detail: "Voice synthesis & translation", isActive: isAIDubbingPage, onSelect: onNavigateAIDubbing },
    { id: "ai-video", label: "AI Video", detail: "Cinematic & branded media", isActive: isAIVideoPage, onSelect: onNavigateAIVideo },
    { id: "web-dev", label: "CMS, Data & Security", detail: "Content platforms & secure systems", isActive: isWebDevPage, onSelect: onNavigateWebDev },
    { id: "audio-software", label: "Audio Software & Plugin Dev", detail: "VST3 plugins, DSP & music tech", isActive: isAudioSoftwarePage, onSelect: () => onNavigateAudioSoftware?.() },
    { id: "healthcare", label: "Healthcare Digital Growth", detail: "Doctors, clinics & medical platforms", isActive: isHealthcarePage, onSelect: () => onNavigateHealthcare?.() },
    { id: "social-media", label: "Social Media & Digital Marketing", detail: "LinkedIn, Instagram, TikTok & Facebook", isActive: isSocialMediaPage, onSelect: () => onNavigateSocialMedia?.() },
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-300 selection:bg-purple-600 selection:text-white">
      <div className="qc-grid-overlay fixed inset-0 pointer-events-none z-0 opacity-[0.03]">
        <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)", backgroundSize: "40px 40px" }}></div>
      </div>

      <nav className={`qc-site-header fixed top-0 left-0 right-0 z-50 transition-colors duration-300 border-b ${isScrolled ? "bg-black/90 backdrop-blur-md border-white/10" : "bg-black/40 backdrop-blur-sm border-white/5"} h-[84px] sm:h-[96px] flex items-center`}>
        <div className="w-full px-6 sm:px-10 lg:px-12 relative flex items-center justify-between h-full">
          {/* Left Brand / Logo: Visible on all pages with explicit stable dimensions */}
          <div className="flex items-center z-10 flex-shrink-0">
            <button 
              onClick={onNavigateHome} 
              className="w-[72px] h-[72px] sm:w-[88px] sm:h-[88px] flex items-center justify-center cursor-pointer transition-opacity hover:opacity-90 flex-shrink-0"
              aria-label="Quantum Climb Home"
            >
              <img 
                src="/images/qclogo.png" 
                alt="Quantum Climb Logo" 
                width={88}
                height={88}
                className="w-full h-full object-contain brightness-110 select-none pointer-events-none" 
                referrerPolicy="no-referrer"
              />
            </button>
          </div>

          {/* Primary Navigation Links: aligned immediately before the project CTA on desktop/tablet */}
          <div className="hidden md:flex items-center gap-1 sm:gap-1.5 lg:gap-3 ml-auto mr-3 sm:mr-4 lg:mr-6 z-10 pointer-events-auto">
            <button 
              onClick={onNavigateHome} 
              className={`px-2.5 sm:px-3 lg:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium tracking-wide uppercase cursor-pointer select-none inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap ${
                currentPage === "home" 
                  ? "text-white" 
                  : "text-white/55 hover:text-white"
              }`}
            >
              Agency
            </button>

            {/* SERVICES Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setIsServicesDropdownOpen(true)}
              onMouseLeave={() => setIsServicesDropdownOpen(false)}
            >
              <button 
                onClick={() => {
                  onNavigateServices?.();
                  setIsServicesDropdownOpen(false);
                }} 
                onFocus={() => setIsServicesDropdownOpen(true)}
                className={`px-2.5 sm:px-3 lg:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium tracking-wide uppercase cursor-pointer select-none inline-flex items-center gap-1.5 justify-center transition-colors duration-200 whitespace-nowrap ${
                  isAnyServiceActive
                    ? "text-white" 
                    : "text-white/55 hover:text-white"
                }`}
                aria-expanded={isServicesDropdownOpen}
                aria-haspopup="true"
              >
                <span>Services</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isServicesDropdownOpen ? "rotate-180 text-purple-400" : "opacity-60"}`} />
              </button>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {isServicesDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-72 sm:w-80 z-50 pointer-events-auto"
                  >
                    <div className="bg-zinc-950 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.9)] p-2 relative backdrop-blur-xl">
                      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-80" />

                      <div className="space-y-1">
                        {serviceNavItems.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              item.onSelect();
                              setIsServicesDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between group/link transition-all border border-transparent hover:border-purple-500/30 hover:bg-white/5 cursor-pointer ${
                              item.isActive ? "bg-purple-500/10 border-purple-500/30 text-white" : "text-zinc-300"
                            }`}
                          >
                            <div>
                              <div className="text-xs font-semibold tracking-wide uppercase group-hover/link:text-white">
                                {item.label}
                              </div>
                              <div className="text-[10px] font-mono text-zinc-500 group-hover/link:text-purple-400 mt-0.5">
                                {item.detail}
                              </div>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-zinc-600 group-hover/link:text-purple-400 group-hover/link:translate-x-0.5 transition-all" />
                          </button>
                        ))}
                      </div>

                      <div className="border-t border-white/10 mt-2 pt-2">
                        <button
                          onClick={() => {
                            onNavigateServices?.();
                            setIsServicesDropdownOpen(false);
                          }}
                          className="w-full px-3.5 py-2 text-left text-[11px] font-mono uppercase tracking-wider text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <span>Services Overview</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={onNavigateProducts} 
              className={`px-2.5 sm:px-3 lg:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium tracking-wide uppercase cursor-pointer select-none inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap ${
                isProductsPage 
                  ? "text-white" 
                  : "text-white/55 hover:text-white"
              }`}
            >
              Products
            </button>
          </div>

          {/* Right Action CTA & Mobile Toggle */}
          <div className="flex items-center gap-3 z-10 flex-shrink-0">
            <div className="hidden md:block flex-shrink-0">
              <ThemeToggle />
            </div>

            <button 
              onClick={onNavigateContact} 
              className="hidden md:block px-4 py-2 border border-purple-500/30 bg-purple-500/10 hover:bg-purple-600 hover:border-purple-600 text-white font-semibold text-xs tracking-wider uppercase transition-all duration-300 cursor-pointer flex-shrink-0"
            >
              Start a Project
            </button>

            <div className="md:hidden flex-shrink-0">
              <ThemeToggle variant="compact" />
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 -mr-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Open Menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </nav>

      <main className="relative z-10">
        {isAdminPage ? (
          <AdminDashboardSection
            isConfigured={isSupabaseConfigured}
            isLoading={isPortfolioLoading}
            isAdmin={isAdmin}
            userEmail={userEmail}
            items={portfolioItems}
            siteVideos={siteVideos}
            featuredItems={featuredItems}
            onSaveFeaturedItem={onSaveFeaturedItem}
            onAddFeaturedItem={onAddFeaturedItem}
            onDeleteFeaturedItem={onDeleteFeaturedItem}
            onSignIn={onSignIn}
            onSignOut={onSignOut}
            onClaimAdmin={onClaimAdmin}
            onSaveItem={onSaveItem}
            onDeleteItem={onDeleteItem}
            onTogglePublished={onTogglePublished}
            onUploadFile={onUploadFile}
            onSaveSiteVideo={onSaveSiteVideo}
            onDeleteSiteVideo={onDeleteSiteVideo}
            aiProjects={aiProjects ?? []}
            products={products ?? []}
            caseStudies={caseStudies ?? []}
            onSaveCaseStudy={onSaveCaseStudy}
            onDeleteCaseStudy={onDeleteCaseStudy}
            onSaveProduct={onSaveProduct}
            onDeleteProduct={onDeleteProduct}
            onSaveAIProject={onSaveAIProject}
            onDeleteAIProject={onDeleteAIProject}
            onUploadSiteVideo={onUploadSiteVideo}
          />
        ) : isPortfolioPage ? (
          <>
            <VideoGallerySection items={portfolioItems} isLoading={isPortfolioLoading} />
            <ImageGallerySection items={portfolioItems} isLoading={isPortfolioLoading} />
            <MusicPlayerSection items={portfolioItems} isLoading={isPortfolioLoading} />
            <WebsiteLinksSection items={portfolioItems} isLoading={isPortfolioLoading} />
          </>
        ) : currentPage === "privacy" ? (
          <PrivacyPolicy onClose={onNavigateHome} />
        ) : currentPage === "terms" ? (
          <TermsOfService onClose={onNavigateHome} />
        ) : currentPage === "cookies" ? (
          <CookiePolicy onClose={onNavigateHome} />
        ) : isContactPage ? (
          <ContactPage
            onOpenContactModal={onNavigateContact}
            onNavigateHome={onNavigateHome}
            onNavigatePortfolio={onNavigatePortfolio}
            onSubmitInquiry={onSubmitInquiry}
            initialServices={contactPresetServices}
          />
        ) : isServicesPage ? (
          <ServicesPage
            onOpenContactModal={onNavigateContact}
            onNavigateAIDubbing={onNavigateAIDubbing}
            onNavigateAIVideo={onNavigateAIVideo}
            onNavigateWebDev={onNavigateWebDev}
            onNavigateAudioSoftware={() => onNavigateAudioSoftware?.()}
            onNavigateHealthcare={() => onNavigateHealthcare?.()}
            onNavigateSocialMedia={() => onNavigateSocialMedia?.()}
          />
        ) : isHealthcarePage ? (
          <HealthcareDigitalGrowthPage
            onOpenContactModal={() => (onNavigateContactWithServices ? onNavigateContactWithServices(["healthcare"]) : onNavigateContact())}
          />
        ) : isSocialMediaPage ? (
          <SocialMediaMarketingPage
            onOpenContactModal={() => (onNavigateContactWithServices ? onNavigateContactWithServices(["marketing"]) : onNavigateContact())}
            onNavigateHealthcare={() => onNavigateHealthcare?.()}
          />
        ) : isAudioSoftwarePage ? (
          <AudioSoftwarePage
            onOpenContactModal={onNavigateContact}
            onNavigateProducts={() => onNavigateProducts?.()}
            onNavigateAudioPlugins={() => onNavigateAudioPlugins?.()}
          />
        ) : isAudioPluginsPage ? (
          <AudioPluginsPage onOpenContactModal={onNavigateContact} />
        ) : isQFnBDemoPage ? (
          <QFnBDemoPage
            onNavigateQFnB={() => onNavigateQFnB?.()}
            onSubmitDemoRequest={onSubmitQFnBDemoRequest ?? (async () => {})}
          />
        ) : isQFnBPage ? (
          <QFnBPage 
            onOpenContactModal={onNavigateContact}
            onNavigateProducts={() => onNavigateProducts?.()}
            onNavigateQFnBDemo={() => onNavigateQFnBDemo?.()}
          />
        ) : isQTransitionPage ? (
          <QTransitionPage
            onNavigateProducts={() => onNavigateProducts?.()}
          />
        ) : caseStudy ? (
          <CaseStudyPage
            study={caseStudy}
            others={(caseStudies ?? []).filter((entry) => entry.enabled && entry.slug !== caseStudy.slug).slice(0, 3)}
            onOpenContactModal={onNavigateContact}
            onBack={onNavigateWebDev}
            onOpenStudy={(slug) => onNavigatePage?.("case-study", { slug })}
          />
        ) : currentPage === "case-study" && caseStudies === null ? (
          <div className="min-h-screen bg-black" aria-busy="true" />
        ) : product ? (
          <ProductPage product={product} onOpenContactModal={onNavigateContact} onBackToProducts={() => onNavigateProducts?.()} />
        ) : currentPage === "product" && products === null ? (
          <div className="min-h-screen bg-black" aria-busy="true" />
        ) : currentPage === "products" || currentPage === "product" ? (
          <ProductsPage 
            products={products}
            onOpenProduct={(slug) => onNavigatePage?.("product", { slug })}
            onOpenContactModal={onNavigateContact}
            onNavigateQFnB={() => onNavigateQFnB?.()}
            onNavigateAudioPlugins={() => onNavigateAudioPlugins?.()}
            onNavigateQTransition={() => onNavigateQTransition?.()}
          />
        ) : isAIDubbingPage ? (
          <AIDubbingPage 
            onOpenContactModal={onNavigateContact} 
            onNavigatePortfolio={onNavigatePortfolio} 
            siteVideos={siteVideos} 
          />
        ) : aiProject ? (
          <AIProjectPage project={aiProject} onOpenContactModal={onNavigateContact} onBackToAIVideo={onNavigateAIVideo} />
        ) : currentPage === "ai-project" && aiProjects === null ? (
          <div className="min-h-screen bg-black" aria-busy="true" />
        ) : isAIVideoPage || currentPage === "ai-project" ? (
          <AIVideoPage onOpenContactModal={onNavigateContact} siteVideos={siteVideos} aiProjects={aiProjects ?? []} onNavigatePage={onNavigatePage} />
        ) : isWebDevPage || currentPage === "case-study" ? (
          <WebDevPage 
            onOpenContactModal={onNavigateContact} 
            items={portfolioItems}
            isLoading={isPortfolioLoading}
            caseStudies={caseStudies ?? []}
            onOpenCaseStudy={(slug) => onNavigatePage?.("case-study", { slug })}
          />
        ) : (
          <HomePage 
            onOpenContactModal={onNavigateContact} 
            onNavigateAIDubbing={onNavigateAIDubbing} 
            onNavigateAIVideo={onNavigateAIVideo}
            onNavigateWebDev={onNavigateWebDev}
            onNavigateSocialMedia={onNavigateSocialMedia}
            onNavigateHealthcare={onNavigateHealthcare}
            featuredItems={featuredItems}
            siteVideos={siteVideos}
            portfolioItems={portfolioItems}
            onNavigatePage={onNavigatePage}
          />
        )}
      </main>

      {isPortfolioPage ? <PortfolioFooter /> : isAdminPage || isLegalPage ? null : <Footer onAdminClick={onNavigateAdmin} onPrivacyClick={onNavigatePrivacy} onTermsClick={onNavigateTerms} onCookiesClick={onNavigateCookies} />}

      <ContactModal isOpen={isContactModalOpen} onClose={onCloseContactModal} />
      {!isAdminPage && <WhatsAppWidget />}

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/98 z-[999] backdrop-blur-lg flex flex-col justify-between p-6 pt-24"
          >
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute top-6 right-6 p-3 text-zinc-400 hover:text-white rounded-full bg-white/5 border border-white/5 shadow-lg cursor-pointer animate-fade-in"
              aria-label="Close Menu"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex flex-col gap-5 text-xl sm:text-2xl font-bold tracking-tight text-white uppercase mt-6 overflow-y-auto max-h-[calc(100vh-220px)] pr-2">
              <button
                onClick={() => {
                  onNavigateHome();
                  setIsMobileMenuOpen(false);
                }}
                className={`text-left py-2 border-b border-white/5 hover:text-purple-400 transition-colors ${currentPage === "home" ? "text-purple-400 border-purple-500/20" : ""}`}
              >
                Agency
              </button>

              {/* Mobile Services Accordion */}
              <div className="border-b border-white/5 pb-2">
                <button
                  onClick={() => setIsMobileServicesOpen(prev => !prev)}
                  className={`w-full text-left py-2 flex items-center justify-between hover:text-purple-400 transition-colors ${
                    isAnyServiceActive ? "text-purple-400" : ""
                  }`}
                >
                  <span>Services</span>
                  <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${isMobileServicesOpen ? "rotate-180 text-purple-400" : "text-zinc-500"}`} />
                </button>

                <AnimatePresence>
                  {isMobileServicesOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden flex flex-col gap-2 pt-2 pb-2 pl-3 border-l-2 border-purple-500/40 ml-1 text-sm font-medium"
                    >
                      <button
                        onClick={() => {
                          onNavigateServices?.();
                          setIsMobileMenuOpen(false);
                        }}
                        className={`text-left py-1.5 transition-colors uppercase text-xs tracking-wider font-mono ${
                          isServicesPage ? "text-purple-400 font-bold" : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Services Overview →
                      </button>
                      {serviceNavItems.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            item.onSelect();
                            setIsMobileMenuOpen(false);
                          }}
                          className={`text-left py-1.5 transition-colors uppercase text-xs tracking-wide ${
                            item.isActive ? "text-purple-400 font-bold" : "text-zinc-300 hover:text-white"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={() => {
                  onNavigateProducts?.();
                  setIsMobileMenuOpen(false);
                }}
                className={`text-left py-2 border-b border-white/5 hover:text-purple-400 transition-colors ${isProductsPage ? "text-purple-400 border-purple-500/20" : ""}`}
              >
                Products
              </button>
              
              <button
                onClick={() => {
                  onNavigateContact();
                  setIsMobileMenuOpen(false);
                }}
                className="mt-4 w-full py-4 text-center border border-purple-500/30 bg-purple-500/10 hover:bg-purple-600 hover:border-purple-600 text-white font-bold text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer animate-fade-in"
              >
                Start a Project
              </button>
            </div>

            <div className="flex flex-col items-center gap-4 border-t border-white/5 pt-6 text-center text-xs font-mono text-zinc-500">
              <ThemeToggle variant="menu" />
              <p className="uppercase tracking-widest mb-1">QUANTUM CLIMB</p>
              <p>AI-Powered Digital Products, Media & Experiences</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
