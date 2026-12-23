import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2, Upload } from "lucide-react";
import {
  DETAIL_PAGE_OPTIONS,
  EMPTY_PRODUCT,
  isPayPalUrl,
  isSafeLink,
  PRODUCT_STATUS_LABELS,
  productPath,
  type Product,
  type ProductStatus,
  type PurchaseType,
} from "../lib/products";
import { inputClass, labelClass, moveItem, PairList, slugify, smallButton } from "./AdminProjects";

type Props = Readonly<{
  products: Product[];
  onSave: (product: Product) => Promise<string>;
  onDelete: (id: string) => Promise<string>;
  onUploadImage: (file: File, onProgress?: (progress: number) => void) => Promise<string>;
}>;

const lines = (values: string[]) => values.map((value) => value.trim()).filter(Boolean);

function cleanProduct(product: Product): Product {
  return {
    ...product,
    description: lines(product.description),
    tags: lines(product.tags),
    gallery: lines(product.gallery),
    features: product.features.map((f) => ({ title: f.title.trim(), text: f.text.trim() })).filter((f) => f.title),
    facts: product.facts.map((f) => ({ label: f.label.trim(), value: f.value.trim() })).filter((f) => f.label && f.value),
  };
}

/** Human-readable problems that would stop the product from saving (mirrors the database checks). */
function validate(product: Product): string | null {
  if (!product.name.trim()) return "Name is required.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(product.slug)) return "The page address (slug) may only use lowercase letters, numbers and single hyphens.";
  if (product.demoUrl.trim() && !isSafeLink(product.demoUrl)) return "Demo link must start with https:// (or / for a page on this site).";
  if (product.docsUrl.trim() && !isSafeLink(product.docsUrl)) return "Documentation link must start with https:// (or / for a page on this site).";
  if (product.purchaseType === "paypal" && !isPayPalUrl(product.paypalUrl)) return "PayPal link must be an https:// link on paypal.com or paypal.me.";
  if (product.paypalUrl.trim() && !isPayPalUrl(product.paypalUrl)) return "PayPal link must be an https:// link on paypal.com or paypal.me.";
  return null;
}

export function ProductCatalogueAdminTab({ products, onSave, onDelete, onUploadImage }: Props) {
  const [draft, setDraft] = useState<Product | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);

  const update = (patch: Partial<Product>) => setDraft((current) => (current ? { ...current, ...patch } : current));

  const openProduct = (product: Product | null) => {
    setStatus(null);
    setSlugTouched(Boolean(product));
    setDraft(product ? { ...product } : { ...EMPTY_PRODUCT, sortOrder: (products.at(-1)?.sortOrder ?? 0) + 10 });
  };

  const run = async (action: () => Promise<string>) => {
    setBusy(true);
    setStatus(null);
    try {
      setStatus({ kind: "ok", text: await action() });
    } catch (error) {
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "Something went wrong." });
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      if (!draft) return "";
      const cleaned = cleanProduct(draft);
      const problem = validate(cleaned);
      if (problem) throw new Error(problem);
      const message = await onSave(cleaned);
      setDraft(draft.id ? cleaned : null);
      return message;
    });

  const remove = () =>
    run(async () => {
      if (!draft?.id) return "";
      if (!globalThis.confirm(`Delete the product "${draft.name}"? This cannot be undone.`)) return "Delete cancelled.";
      const message = await onDelete(draft.id);
      setDraft(null);
      return message;
    });

  const pickImages = (label: string, multiple: boolean, onUrls: (urls: string[]) => void) => {
    const input = globalThis.document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = multiple;
    input.onchange = async () => {
      const files = Array.from(input.files ?? []);
      if (files.length === 0) return;
      setStatus(null);
      try {
        const urls: string[] = [];
        for (const [i, file] of files.entries()) {
          setUploading(`${label}: uploading ${i + 1} of ${files.length}…`);
          urls.push(await onUploadImage(file));
        }
        onUrls(urls);
      } catch (error) {
        setStatus({ kind: "error", text: error instanceof Error ? error.message : "Upload failed." });
      } finally {
        setUploading(null);
      }
    };
    input.click();
  };

  if (!draft) {
    return (
      <div className="border border-white/10 bg-zinc-950/50 p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">Products</h2>
          <button onClick={() => openProduct(null)} className={smallButton}>
            <Plus className="h-4 w-4" /> New product
          </button>
        </div>
        <p className="mb-6 text-sm text-zinc-400">
          Everything on the public <span className="text-purple-300">Products</span> page comes from here. Turn <span className="text-purple-300">Enabled</span> on to
          publish, and add a demo link and a PayPal link to give each product Try-it and Buy buttons.
        </p>

        {status ? <p className={`mb-4 text-sm ${status.kind === "error" ? "text-red-400" : "text-emerald-400"}`}>{status.text}</p> : null}

        <div className="space-y-3">
          {products.length === 0 ? (
            <div className="border border-dashed border-white/10 p-5 text-sm text-zinc-500">No products yet.</div>
          ) : (
            products.map((product) => (
              <article key={product.id ?? product.slug} className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-black/30 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white">{product.name}</h3>
                    <span className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider ${product.enabled ? "bg-emerald-500/15 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}>
                      {product.enabled ? "Live" : "Draft"}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-white/5 text-zinc-400">{PRODUCT_STATUS_LABELS[product.status]}</span>
                    {product.demoUrl ? <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-purple-500/15 text-purple-300">Demo</span> : null}
                    {product.purchaseType === "paypal" ? <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-blue-500/15 text-blue-300">PayPal</span> : null}
                  </div>
                  <p className="text-xs text-zinc-500">{product.detailPage ? "Custom page" : productPath(product.slug)}</p>
                </div>
                <button onClick={() => openProduct(product)} className={smallButton}>
                  Edit
                </button>
              </article>
            ))
          )}
        </div>
      </div>
    );
  }

  const isNew = !draft.id;

  return (
    <div className="space-y-6 border border-white/10 bg-zinc-950/50 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-white">{isNew ? "New product" : `Edit: ${draft.name || "Untitled"}`}</h2>
        <button onClick={() => setDraft(null)} className={smallButton}>
          ← All products
        </button>
      </div>

      {/* Basics */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>Name</label>
          <input
            className={inputClass}
            value={draft.name}
            onChange={(event) => update({ name: event.target.value, ...(slugTouched ? {} : { slug: slugify(event.target.value) }) })}
          />
        </div>
        <div>
          <label className={labelClass}>Page address</label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">/products/</span>
            <input
              className={inputClass}
              value={draft.slug}
              onChange={(event) => {
                setSlugTouched(true);
                update({ slug: slugify(event.target.value) });
              }}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Category (e.g. Audio technology)</label>
          <input className={inputClass} value={draft.category} onChange={(event) => update({ category: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Badge (e.g. NEW RELEASE, optional)</label>
          <input className={inputClass} value={draft.badge} onChange={(event) => update({ badge: event.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass}>Small line beside the badge (optional)</label>
          <input className={inputClass} value={draft.kicker} onChange={(event) => update({ kicker: event.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass}>Headline (bold statement)</label>
          <input className={inputClass} value={draft.headline} onChange={(event) => update({ headline: event.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass}>Short description (shown on the Products page)</label>
          <textarea className={inputClass} rows={3} value={draft.tagline} onChange={(event) => update({ tagline: event.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Availability</label>
          <select className={inputClass} value={draft.status} onChange={(event) => update({ status: event.target.value as ProductStatus })}>
            {(Object.keys(PRODUCT_STATUS_LABELS) as ProductStatus[]).map((value) => (
              <option key={value} value={value}>
                {PRODUCT_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Sort order (lower = first)</label>
          <input type="number" className={inputClass} value={draft.sortOrder ?? 0} onChange={(event) => update({ sortOrder: Number(event.target.value) || 0 })} />
        </div>
        <div>
          <label className={labelClass}>Chips on the image (one per line, max 2 shown, e.g. platform)</label>
          <textarea className={inputClass} rows={3} value={draft.tags.join("\n")} onChange={(event) => update({ tags: event.target.value.split("\n") })} />
        </div>
        <div>
          <label className={labelClass}>Product image</label>
          <div className="space-y-2">
            <input className={inputClass} value={draft.image ?? ""} placeholder="Image URL" onChange={(event) => update({ image: event.target.value })} />
            <button type="button" className={smallButton} onClick={() => pickImages("Image", false, ([url]) => update({ image: url }))}>
              <Upload className="h-4 w-4" /> Upload image
            </button>
            {draft.image ? <img src={draft.image} alt="" className="h-24 w-44 object-cover" /> : null}
          </div>
        </div>
      </div>

      {/* Demo + purchase */}
      <div className="space-y-4 border border-purple-500/20 bg-purple-500/5 p-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Demo &amp; purchase links</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>Demo link (https://… or /page on this site)</label>
            <input className={inputClass} value={draft.demoUrl} placeholder="https://demo.example.com" onChange={(event) => update({ demoUrl: event.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Demo button text</label>
            <input className={inputClass} value={draft.demoLabel} placeholder="Try the demo" onChange={(event) => update({ demoLabel: event.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Documentation link (optional)</label>
            <input className={inputClass} value={draft.docsUrl} placeholder="https://…" onChange={(event) => update({ docsUrl: event.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Buy button</label>
            <select className={inputClass} value={draft.purchaseType} onChange={(event) => update({ purchaseType: event.target.value as PurchaseType })}>
              <option value="none">No buy button</option>
              <option value="paypal">PayPal (opens PayPal checkout)</option>
              <option value="contact">Contact us (opens the contact form)</option>
            </select>
          </div>
          {draft.purchaseType === "paypal" ? (
            <div className="md:col-span-2">
              <label className={labelClass}>PayPal payment link (create one in PayPal → Pay Links and Buttons, then paste it)</label>
              <input className={inputClass} value={draft.paypalUrl} placeholder="https://www.paypal.com/ncp/payment/…" onChange={(event) => update({ paypalUrl: event.target.value })} />
              <p className="mt-1 text-xs text-zinc-500">Only https links on paypal.com or paypal.me are accepted. Payments are handled by PayPal; nothing is stored here.</p>
            </div>
          ) : null}
          {draft.purchaseType !== "none" ? (
            <>
              <div>
                <label className={labelClass}>Price shown (free text, e.g. $49 one-time)</label>
                <input className={inputClass} value={draft.priceLabel} onChange={(event) => update({ priceLabel: event.target.value })} />
              </div>
              <div>
                <label className={labelClass}>Buy button text</label>
                <input className={inputClass} value={draft.buyLabel} placeholder={draft.purchaseType === "paypal" ? "Buy now" : "Get in touch"} onChange={(event) => update({ buyLabel: event.target.value })} />
              </div>
            </>
          ) : null}
        </div>
        <p className="text-xs text-zinc-500">The buy button is hidden while availability is “Coming soon”.</p>
      </div>

      {/* Product page content */}
      <div>
        <label className={labelClass}>Which page opens from “Explore”</label>
        <select className={inputClass} value={draft.detailPage} onChange={(event) => update({ detailPage: event.target.value as Product["detailPage"] })}>
          {DETAIL_PAGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {draft.detailPage === "" ? (
        <>
          <div>
            <label className={labelClass}>About the product (separate paragraphs with a blank line)</label>
            <textarea
              className={inputClass}
              rows={8}
              value={draft.description.join("\n\n")}
              onChange={(event) => update({ description: event.target.value.split("\n\n") })}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Screenshots</h3>
              <button type="button" className={smallButton} onClick={() => pickImages("Screenshots", true, (urls) => update({ gallery: [...draft.gallery, ...urls] }))}>
                <Upload className="h-4 w-4" /> Upload images
              </button>
            </div>
            {draft.gallery.length === 0 ? (
              <p className="text-xs text-zinc-500">No images. The section stays hidden until you add some.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {draft.gallery.map((url, index) => (
                  <div key={url + index} className="space-y-1">
                    <img src={url} alt="" className="aspect-video w-full object-cover" />
                    <div className="flex gap-1">
                      <button type="button" aria-label="Move earlier" className={smallButton} onClick={() => update({ gallery: moveItem(draft.gallery, index, -1) })}>
                        <ArrowUp className="h-3.5 w-3.5 -rotate-90" />
                      </button>
                      <button type="button" aria-label="Move later" className={smallButton} onClick={() => update({ gallery: moveItem(draft.gallery, index, 1) })}>
                        <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                      </button>
                      <button type="button" aria-label="Remove image" className={smallButton} onClick={() => update({ gallery: draft.gallery.filter((_, i) => i !== index) })}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <PairList
          title="Features (title + optional detail)"
          addLabel="Add feature"
          keyPlaceholder="Title"
          valuePlaceholder="Detail (optional)"
          rows={draft.features.map((f) => [f.title, f.text] as [string, string])}
          onChange={(rows) => update({ features: rows.map(([title, text]) => ({ title, text })) })}
        />
        {draft.detailPage === "" ? (
          <PairList
            title="Key facts (shown on the product page)"
            addLabel="Add fact"
            keyPlaceholder="Label (e.g. Platform)"
            valuePlaceholder="Value"
            rows={draft.facts.map((f) => [f.label, f.value] as [string, string])}
            onChange={(rows) => update({ facts: rows.map(([label, value]) => ({ label, value })) })}
          />
        ) : null}
      </div>

      <div>
        <label className={labelClass}>Search / link description (one or two sentences)</label>
        <textarea className={inputClass} rows={2} value={draft.seoDescription} onChange={(event) => update({ seoDescription: event.target.value })} />
      </div>

      <div className="space-y-2">
        <label className="flex items-center gap-3 text-sm text-white">
          <input type="checkbox" checked={draft.featured} onChange={(event) => update({ featured: event.target.checked })} className="h-4 w-4" />
          Featured (adds the accent bar on the Products page)
        </label>
        <label className="flex items-center gap-3 text-sm text-white">
          <input type="checkbox" checked={draft.enabled} onChange={(event) => update({ enabled: event.target.checked })} className="h-4 w-4" />
          Enabled (visible on the Products page{draft.detailPage === "" ? ` and live at ${productPath(draft.slug || "your-slug")}` : ""})
        </label>
      </div>

      {uploading ? <p className="text-sm text-purple-300">{uploading}</p> : null}
      {status ? <p className={`text-sm ${status.kind === "error" ? "text-red-400" : "text-emerald-400"}`}>{status.text}</p> : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
        <button
          type="button"
          disabled={busy || Boolean(uploading)}
          onClick={() => void save()}
          className="bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-black hover:bg-purple-600 hover:text-white transition-colors disabled:opacity-40"
        >
          {busy ? "Saving…" : "Save product"}
        </button>
        {draft.id && draft.enabled && draft.detailPage === "" ? (
          <a href={productPath(draft.slug)} target="_blank" rel="noopener noreferrer" className={smallButton}>
            <ExternalLink className="h-4 w-4" /> View live page
          </a>
        ) : null}
        {draft.id ? (
          <button type="button" disabled={busy} onClick={() => void remove()} className={`${smallButton} ml-auto text-red-300`}>
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        ) : null}
      </div>
    </div>
  );
}
