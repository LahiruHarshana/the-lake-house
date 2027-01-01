import type { PublicSiteSettingsDto } from "@/lib/public-site-settings";
import { buildPublicSiteSettingsDto } from "@/lib/public-site-settings";
import { isDatabaseConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { MediaAssetModel, SiteSettingsModel } from "@/server/models";
import { revalidatePublicContent } from "@/server/services/public-content-service";
import { revalidatePath } from "next/cache";

const KEY = "default";

export type { PublicSiteSettingsDto };

export async function getSiteSettings() {
  await connectToDatabase();
  let settings = await SiteSettingsModel.findOne({ key: KEY });
  if (!settings) {
    settings = await SiteSettingsModel.create({ key: KEY });
  }
  return serializeSettings(settings.toObject());
}

export async function updateSiteSettings(input: Record<string, unknown>) {
  await connectToDatabase();
  const settings = await SiteSettingsModel.findOneAndUpdate(
    { key: KEY },
    { $set: input, key: KEY },
    { new: true, upsert: true },
  );
  revalidatePublicContent();
  revalidatePath("/", "layout");
  revalidatePath("/contact");
  revalidatePath("/booking");
  revalidatePath("/privacy-policy");
  return serializeSettings(settings.toObject());
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettingsDto> {
  if (!isDatabaseConfigured()) {
    return buildPublicSiteSettingsDto(null, null);
  }
  try {
    await connectToDatabase();
    const settings = await SiteSettingsModel.findOne({ key: KEY }).lean();
    if (!settings) return buildPublicSiteSettingsDto(null, null);

    let footerImageUrl: string | null = null;
    if (settings.footerBackgroundMediaId) {
      const asset = await MediaAssetModel.findById(settings.footerBackgroundMediaId)
        .select("secureUrl")
        .lean();
      footerImageUrl = asset?.secureUrl ?? null;
    }

    return buildPublicSiteSettingsDto(settings as Record<string, unknown>, footerImageUrl);
  } catch {
    return buildPublicSiteSettingsDto(null, null);
  }
}

function serializeSettings(item: Record<string, unknown>) {
  return {
    id: String(item._id),
    propertyName: String(item.propertyName ?? "The Lake House Koggala"),
    tagline: String(item.tagline ?? ""),
    propertyDescription: String(item.propertyDescription ?? ""),
    timezone: String(item.timezone ?? "Asia/Colombo"),
    defaultCurrency: String(item.defaultCurrency ?? "LKR"),
    defaultLanguage: String(item.defaultLanguage ?? "en"),
    contactEmail: String(item.contactEmail ?? ""),
    enquiryEmail: String(item.enquiryEmail ?? ""),
    phones: Array.isArray(item.phones) ? item.phones.map(String) : [],
    whatsapp: String(item.whatsapp ?? ""),
    address: String(item.address ?? ""),
    mapsUrl: String(item.mapsUrl ?? ""),
    socialLinks: Array.isArray(item.socialLinks) ? item.socialLinks : [],
    bookingExplanation: String(item.bookingExplanation ?? ""),
    checkInInfo: String(item.checkInInfo ?? ""),
    checkOutInfo: String(item.checkOutInfo ?? ""),
    defaultSeoTitle: String(item.defaultSeoTitle ?? ""),
    defaultSeoDescription: String(item.defaultSeoDescription ?? ""),
    indexingEnabled: Boolean(item.indexingEnabled),
    newsletterEnabled: Boolean(item.newsletterEnabled),
    footerBackgroundMediaId: item.footerBackgroundMediaId ? String(item.footerBackgroundMediaId) : null,
    footerHeading: String(item.footerHeading ?? ""),
    footerDescription: String(item.footerDescription ?? ""),
    footerCtaLabel: String(item.footerCtaLabel ?? ""),
    footerCtaHref: String(item.footerCtaHref ?? ""),
  };
}
