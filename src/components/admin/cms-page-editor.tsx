"use client";

import { useState } from "react";
import { MediaPickerDialog } from "@/components/admin/media-picker-dialog";

type CtaValue = {
  label?: string;
  href?: string;
};

type SectionItemValue = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  href: string;
  mediaId: string;
  visible: boolean;
  sortOrder: number;
};

type Section = {
  id: string;
  key: string;
  type: string;
  visible: boolean;
  eyebrow: string;
  heading: string;
  emphasis: string;
  description: string;
  caption: string;
  mediaId: string;
  variant: string;
  sortOrder: number;
  primaryCta?: CtaValue;
  secondaryCta?: CtaValue;
  items: SectionItemValue[];
};

export function CmsPageEditor({
  pageId,
  pageSlug,
  initialStatus,
  initialSections,
  initialSeoTitle,
  initialSeoDescription,
  revision: initialRevision,
}: {
  pageId: string;
  pageSlug: string;
  initialStatus: string;
  initialSections: Section[];
  initialSeoTitle: string;
  initialSeoDescription: string;
  revision: number;
}) {
  const [sections, setSections] = useState(initialSections);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [seoTitle, setSeoTitle] = useState(initialSeoTitle);
  const [seoDescription, setSeoDescription] = useState(initialSeoDescription);
  const [status, setStatus] = useState(initialStatus);
  const [revision, setRevision] = useState(initialRevision);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<
    | { kind: "section" }
    | { kind: "item"; itemIndex: number }
    | null
  >(null);

  const selected = sections[selectedIndex];

  function updateSelected(patch: Partial<Section>) {
    setSections((current) =>
      current.map((item, idx) => (idx === selectedIndex ? { ...item, ...patch } : item)),
    );
  }

  function moveSection(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= sections.length) return;
    setSections((current) => {
      const copy = [...current];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, moved);
      return copy.map((sec, idx) => ({ ...sec, sortOrder: idx }));
    });
    setSelectedIndex(nextIndex);
  }

  function addItem() {
    if (!selected) return;
    const nextOrder = selected.items.length;
    const nextItem: SectionItemValue = {
      id: `${selected.key}-item-${Date.now()}`,
      title: "",
      subtitle: "",
      description: "",
      badge: "",
      href: "",
      mediaId: "",
      visible: true,
      sortOrder: nextOrder,
    };
    updateSelected({ items: [...selected.items, nextItem] });
  }

  function updateItem(itemIndex: number, patch: Partial<SectionItemValue>) {
    if (!selected) return;
    updateSelected({
      items: selected.items.map((item, idx) => (idx === itemIndex ? { ...item, ...patch } : item)),
    });
  }

  function removeItem(itemIndex: number) {
    if (!selected) return;
    updateSelected({
      items: selected.items
        .filter((_, idx) => idx !== itemIndex)
        .map((item, idx) => ({ ...item, sortOrder: idx })),
    });
  }

  function moveItem(itemIndex: number, direction: -1 | 1) {
    if (!selected) return;
    const targetIndex = itemIndex + direction;
    if (targetIndex < 0 || targetIndex >= selected.items.length) return;
    const copy = [...selected.items];
    const [moved] = copy.splice(itemIndex, 1);
    copy.splice(targetIndex, 0, moved);
    updateSelected({ items: copy.map((item, idx) => ({ ...item, sortOrder: idx })) });
  }

  function toPayloadSections() {
    return sections.map((sec, idx) => ({
      key: sec.key,
      type: sec.type,
      visible: sec.visible,
      eyebrow: sec.eyebrow || undefined,
      heading: sec.heading || undefined,
      emphasis: sec.emphasis || undefined,
      description: sec.description || undefined,
      caption: sec.caption || undefined,
      mediaId: sec.mediaId || undefined,
      variant: sec.variant || undefined,
      sortOrder: idx,
      primaryCta:
        sec.primaryCta?.label || sec.primaryCta?.href
          ? { label: sec.primaryCta?.label || undefined, href: sec.primaryCta?.href || undefined }
          : undefined,
      secondaryCta:
        sec.secondaryCta?.label || sec.secondaryCta?.href
          ? { label: sec.secondaryCta?.label || undefined, href: sec.secondaryCta?.href || undefined }
          : undefined,
      items:
        sec.items.length > 0
          ? sec.items.map((item, itemIdx) => ({
              id: item.id,
              title: item.title || undefined,
              subtitle: item.subtitle || undefined,
              description: item.description || undefined,
              badge: item.badge || undefined,
              href: item.href || undefined,
              mediaId: item.mediaId || undefined,
              visible: item.visible,
              sortOrder: itemIdx,
            }))
          : undefined,
    }));
  }

  async function saveDraft() {
    setBusy(true);
    setNotice(null);
    const response = await fetch(`/api/v1/admin/pages/${pageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        draftSections: toPayloadSections(),
        seoTitle,
        seoDescription,
        revision,
      }),
    });
    const payload = await response.json();
    setBusy(false);
    if (!response.ok) {
      setNotice(payload?.error?.message ?? "Failed to save draft.");
      return;
    }
    setRevision(payload.data.revision);
    setNotice("Draft saved.");
  }

  async function publish() {
    setBusy(true);
    setNotice(null);
    const response = await fetch(`/api/v1/admin/pages/${pageId}/publish`, { method: "POST" });
    const payload = await response.json();
    setBusy(false);
    if (!response.ok) {
      setNotice(payload?.error?.message ?? "Failed to publish.");
      return;
    }
    setRevision(payload.data.revision);
    setStatus(payload.data.publicationStatus);
    setNotice("Published to public website.");
  }

  async function unpublish() {
    setBusy(true);
    setNotice(null);
    const response = await fetch(`/api/v1/admin/pages/${pageId}/unpublish`, { method: "POST" });
    const payload = await response.json();
    setBusy(false);
    if (!response.ok) {
      setNotice(payload?.error?.message ?? "Failed to unpublish.");
      return;
    }
    setRevision(payload.data.revision);
    setStatus(payload.data.publicationStatus);
    setNotice("Page unpublished.");
  }

  const emphasisInvalid =
    Boolean(selected?.emphasis.trim()) &&
    !selected?.heading.includes(selected.emphasis.trim());

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-moss">
          <span>Status: {status}</span>
          <span>·</span>
          <span>Revision {revision}</span>
          {pageSlug === "home" ? (
            <>
              <span>·</span>
              <span>Hero video timing remains developer-controlled</span>
            </>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} className="btn btn-forest" onClick={() => void saveDraft()}>
            Save draft
          </button>
          <button type="button" disabled={busy} className="btn btn-line" onClick={() => void publish()}>
            Publish
          </button>
          {status === "PUBLISHED" ? (
            <button type="button" disabled={busy} className="btn btn-line" onClick={() => void unpublish()}>
              Unpublish
            </button>
          ) : null}
        </div>
      </div>

      {notice ? <p className="rounded-xl border border-line bg-mist px-4 py-2 text-sm text-forest">{notice}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-4">
          <div className="space-y-2 rounded-2xl border border-line bg-white p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-moss">Sections ({sections.length})</p>
            {sections.map((section, idx) => (
              <div key={`${section.id}-${idx}`} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`flex-1 rounded-xl px-3 py-2 text-left text-sm ${
                    idx === selectedIndex ? "bg-forest text-white" : "hover:bg-mist"
                  }`}
                >
                  <span className="block font-medium">{section.key}</span>
                  <span className="text-xs opacity-75">
                    {section.type} {section.visible ? "" : "· Hidden"}
                  </span>
                </button>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    aria-label="Move section up"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="rounded border border-line px-1.5 py-0.5 text-[10px] disabled:opacity-40"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label="Move section down"
                    disabled={idx === sections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="rounded border border-line px-1.5 py-0.5 text-[10px] disabled:opacity-40"
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-2xl border border-line bg-white p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-moss">Page SEO</p>
            <label className="grid gap-1 text-xs">
              <span>SEO title</span>
              <input
                className="rounded-xl border border-line px-3 py-2 text-sm"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span>SEO description</span>
              <textarea
                className="min-h-20 rounded-xl border border-line px-3 py-2 text-sm"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
              />
            </label>
          </div>
        </aside>

        {selected ? (
          <div className="space-y-6 rounded-2xl border border-line bg-white p-6">
            <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-moss">{selected.type}</p>
                <h2 className="font-serif text-2xl text-ink">{selected.key}</h2>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.visible}
                  onChange={(e) => updateSelected({ visible: e.target.checked })}
                />
                Visible on public site
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm">
                <span>Eyebrow</span>
                <input
                  className="rounded-xl border border-line px-3 py-2"
                  value={selected.eyebrow}
                  onChange={(e) => updateSelected({ eyebrow: e.target.value })}
                />
              </label>
              <label className="grid gap-2 text-sm">
                <span>Media ID</span>
                <div className="flex gap-2">
                  <input
                    className="flex-1 rounded-xl border border-line px-3 py-2 text-xs"
                    value={selected.mediaId}
                    placeholder="Optional MediaAsset ID"
                    onChange={(e) => updateSelected({ mediaId: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn-line"
                    onClick={() => setPickerTarget({ kind: "section" })}
                  >
                    Pick
                  </button>
                  {selected.mediaId ? (
                    <button
                      type="button"
                      className="btn btn-line"
                      onClick={() => updateSelected({ mediaId: "" })}
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm">
                <span>Heading</span>
                <input
                  className="rounded-xl border border-line px-3 py-2"
                  value={selected.heading}
                  onChange={(e) => updateSelected({ heading: e.target.value })}
                />
              </label>
              <label className="grid gap-2 text-sm">
                <span>Highlighted phrase (italic serif)</span>
                <input
                  className="rounded-xl border border-line px-3 py-2"
                  value={selected.emphasis}
                  placeholder="Exact phrase inside heading"
                  onChange={(e) => updateSelected({ emphasis: e.target.value })}
                />
                {emphasisInvalid ? (
                  <span className="text-xs text-amber-700">
                    Highlighted phrase should match text inside the heading above.
                  </span>
                ) : null}
              </label>
            </div>

            <label className="grid gap-2 text-sm">
              <span>Description / Body</span>
              <textarea
                className="min-h-32 rounded-xl border border-line px-3 py-2"
                value={selected.description}
                onChange={(e) => updateSelected({ description: e.target.value })}
              />
            </label>

            <label className="grid gap-2 text-sm">
              <span>Caption / Supporting note</span>
              <input
                className="rounded-xl border border-line px-3 py-2"
                value={selected.caption}
                onChange={(e) => updateSelected({ caption: e.target.value })}
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-line p-4">
                <p className="text-xs uppercase tracking-[0.14em] text-moss">Primary CTA</p>
                <input
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  placeholder="Label"
                  value={selected.primaryCta?.label ?? ""}
                  onChange={(e) =>
                    updateSelected({
                      primaryCta: { ...selected.primaryCta, label: e.target.value },
                    })
                  }
                />
                <input
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  placeholder="Destination (e.g. /rooms)"
                  value={selected.primaryCta?.href ?? ""}
                  onChange={(e) =>
                    updateSelected({
                      primaryCta: { ...selected.primaryCta, href: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-2 rounded-xl border border-line p-4">
                <p className="text-xs uppercase tracking-[0.14em] text-moss">Secondary CTA</p>
                <input
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  placeholder="Label"
                  value={selected.secondaryCta?.label ?? ""}
                  onChange={(e) =>
                    updateSelected({
                      secondaryCta: { ...selected.secondaryCta, label: e.target.value },
                    })
                  }
                />
                <input
                  className="w-full rounded-xl border border-line px-3 py-2 text-sm"
                  placeholder="Destination (e.g. /about)"
                  value={selected.secondaryCta?.href ?? ""}
                  onChange={(e) =>
                    updateSelected({
                      secondaryCta: { ...selected.secondaryCta, href: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-line pt-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-moss">Structured Items ({selected.items.length})</p>
                  <p className="text-xs text-moss">
                    Used for Hero chapters, About chapters/facts/journey/principles, FAQ entries, and Policy clauses.
                  </p>
                </div>
                <button type="button" className="btn btn-line" onClick={addItem}>
                  Add item
                </button>
              </div>

              {selected.items.map((item, itemIdx) => (
                <div key={item.id} className="space-y-3 rounded-xl border border-line bg-mist/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium uppercase tracking-[0.14em] text-moss">
                      Item {itemIdx + 1} · {item.id}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1 text-xs">
                        <input
                          type="checkbox"
                          checked={item.visible}
                          onChange={(e) => updateItem(itemIdx, { visible: e.target.checked })}
                        />
                        Visible
                      </label>
                      <button
                        type="button"
                        disabled={itemIdx === 0}
                        onClick={() => moveItem(itemIdx, -1)}
                        className="rounded border border-line px-2 py-0.5 text-xs disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={itemIdx === selected.items.length - 1}
                        onClick={() => moveItem(itemIdx, 1)}
                        className="rounded border border-line px-2 py-0.5 text-xs disabled:opacity-40"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(itemIdx)}
                        className="rounded border border-line px-2 py-0.5 text-xs text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    <input
                      className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
                      placeholder="Title / Question"
                      value={item.title}
                      onChange={(e) => updateItem(itemIdx, { title: e.target.value })}
                    />
                    <input
                      className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
                      placeholder="Subtitle / Stat / Category"
                      value={item.subtitle}
                      onChange={(e) => updateItem(itemIdx, { subtitle: e.target.value })}
                    />
                    <input
                      className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
                      placeholder="Badge / Number"
                      value={item.badge}
                      onChange={(e) => updateItem(itemIdx, { badge: e.target.value })}
                    />
                  </div>
                  <textarea
                    className="min-h-20 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
                    placeholder="Description / Answer"
                    value={item.description}
                    onChange={(e) => updateItem(itemIdx, { description: e.target.value })}
                  />
                  <div className="grid gap-3 md:grid-cols-2">
                    <input
                      className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
                      placeholder="Optional link href"
                      value={item.href}
                      onChange={(e) => updateItem(itemIdx, { href: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <input
                        className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-xs"
                        placeholder="Optional Media ID"
                        value={item.mediaId}
                        onChange={(e) => updateItem(itemIdx, { mediaId: e.target.value })}
                      />
                      <button
                        type="button"
                        className="btn btn-line"
                        onClick={() => setPickerTarget({ kind: "item", itemIndex: itemIdx })}
                      >
                        Pick
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <MediaPickerDialog
        open={Boolean(pickerTarget)}
        accept="image"
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (!pickerTarget) return;
          if (pickerTarget.kind === "section") {
            updateSelected({ mediaId: asset.id });
          } else {
            updateItem(pickerTarget.itemIndex, { mediaId: asset.id });
          }
          setPickerTarget(null);
        }}
      />
    </div>
  );
}
