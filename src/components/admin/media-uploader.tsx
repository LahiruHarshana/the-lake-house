"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MEDIA_FOLDERS, type MediaFolder } from "@/config/media-folders";

export function MediaUploader({ onRegistered }: { onRegistered?: () => void }) {
  const [folder, setFolder] = useState<MediaFolder>("property");
  const [busy, setBusy] = useState(false);

  async function onSelect(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const signResponse = await fetch("/api/v1/admin/media/sign", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ folder }),
      });
      const signPayload = await signResponse.json();
      if (!signResponse.ok || !signPayload?.ok) throw new Error(signPayload?.error?.message ?? "Signing failed.");
      const file = files[0]!;
      const sign = signPayload.data as {
        cloudName: string;
        apiKey: string;
        timestamp: number;
        folder: string;
        allowedFormats: string;
        signature: string;
      };
      const body = new FormData();
      body.append("file", file);
      body.append("api_key", sign.apiKey);
      body.append("timestamp", String(sign.timestamp));
      body.append("signature", sign.signature);
      body.append("folder", sign.folder);
      body.append("allowed_formats", sign.allowedFormats);
      const upload = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/auto/upload`, {
        method: "POST",
        body,
      });
      const uploaded = (await upload.json().catch(() => null)) as
        | { public_id?: string; error?: { message?: string } }
        | null;
      if (!upload.ok || !uploaded?.public_id) {
        throw new Error(uploaded?.error?.message ?? "Cloudinary upload failed.");
      }
      const register = await fetch("/api/v1/admin/media", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          publicId: uploaded.public_id,
          folder,
          originalFilename: file.name,
          alt: file.name,
        }),
      });
      const registerPayload = await register.json();
      if (!register.ok || !registerPayload?.ok) throw new Error(registerPayload?.error?.message ?? "Registration failed.");
      toast.success("Media uploaded.");
      onRegistered?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-3xl border border-dashed border-line bg-white p-6">
      <label className="grid gap-2 text-sm">
        <span>Folder</span>
        <select className="rounded-xl border border-line px-3 py-2" value={folder} onChange={(e) => setFolder(e.target.value as MediaFolder)}>
          {MEDIA_FOLDERS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="file"
          className="sr-only"
          accept="image/*,video/mp4,video/webm"
          disabled={busy}
          onChange={(e) => {
            const selected = e.target.files;
            void onSelect(selected).finally(() => {
              e.target.value = "";
            });
          }}
        />
        <span className="btn btn-line">{busy ? "Uploading…" : "Choose file"}</span>
      </label>
    </div>
  );
}