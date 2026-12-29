import { unstable_cache, revalidatePath, revalidateTag } from "next/cache";
import { getDb } from "@/lib/mongodb";
import { TOURS, type Tour } from "@/data/tours";
import { GALLERY_MEDIA, type MediaAsset } from "@/data/media";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/cms-defaults";
import {
  normalizeInstagramUrl,
  normalizeMapEmbedUrl,
  type CmsTour,
  type HomepageContent,
  type SiteSettings,
} from "@/lib/cms-types";

export const CMS_TAGS = {
  tours: "cms-tours",
  gallery: "cms-gallery",
  settings: "cms-settings",
  homepage: "cms-homepage",
} as const;

interface SingleDoc<T> {
  _id: string;
  data: T;
  updatedAt: string;
}

interface StoredTourDoc extends CmsTour {
  updatedAt?: string;
}

interface StoredMediaDoc extends MediaAsset {
  updatedAt?: string;
}

function stripMongoFields<T extends Record<string, unknown>>(
  doc: T
): Omit<T, "_id" | "updatedAt"> {
  const clone = { ...doc };
  delete clone._id;
  delete clone.updatedAt;
  return clone;
}

function hasMongoUri(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

/**
 * Ensures collections have initial data seeded from static files when empty.
 */
export async function ensureSeeded(): Promise<{
  toursSeeded: boolean;
  gallerySeeded: boolean;
  settingsSeeded: boolean;
  homepageSeeded: boolean;
}> {
  const db = await getDb();
  const now = new Date().toISOString();

  const toursCol = db.collection<StoredTourDoc>("tours");
  const galleryCol = db.collection<StoredMediaDoc>("gallery");
  const settingsCol = db.collection<SingleDoc<SiteSettings>>("settings");
  const homepageCol = db.collection<SingleDoc<HomepageContent>>("homepage");

  await toursCol.createIndex({ slug: 1 }, { unique: true });
  await galleryCol.createIndex({ id: 1 }, { unique: true });

  let toursSeeded = false;
  let gallerySeeded = false;
  let settingsSeeded = false;
  let homepageSeeded = false;

  if ((await toursCol.countDocuments()) === 0) {
    await toursCol.insertMany(
      TOURS.map((tour, index) => ({
        ...tour,
        order: index + 1,
        updatedAt: now,
      }))
    );
    toursSeeded = true;
  }

  if ((await galleryCol.countDocuments()) === 0) {
    await galleryCol.insertMany(
      GALLERY_MEDIA.map((item) => ({
        ...item,
        updatedAt: now,
      }))
    );
    gallerySeeded = true;
  }

  if (!(await settingsCol.findOne({ _id: "site_settings" }))) {
    await settingsCol.insertOne({
      _id: "site_settings",
      data: DEFAULT_SITE_SETTINGS,
      updatedAt: now,
    });
    settingsSeeded = true;
  }

  if (!(await homepageCol.findOne({ _id: "homepage_content" }))) {
    await homepageCol.insertOne({
      _id: "homepage_content",
      data: DEFAULT_HOMEPAGE_CONTENT,
      updatedAt: now,
    });
    homepageSeeded = true;
  }

  return { toursSeeded, gallerySeeded, settingsSeeded, homepageSeeded };
}

// ============================================================================
// TOURS
// ============================================================================

async function fetchToursRaw(): Promise<CmsTour[]> {
  if (!hasMongoUri()) {
    return TOURS.map((t, i) => ({ ...t, order: i + 1 }));
  }
  try {
    const db = await getDb();
    const col = db.collection<StoredTourDoc>("tours");
    let docs = await col.find({}).sort({ order: 1, title: 1 }).toArray();
    if (docs.length === 0) {
      await ensureSeeded();
      docs = await col.find({}).sort({ order: 1, title: 1 }).toArray();
    }
    return docs.map((d) => stripMongoFields(d as unknown as Record<string, unknown>) as unknown as CmsTour);
  } catch (err) {
    console.error("[CMS] Failed to fetch tours from MongoDB, using fallback:", err);
    return TOURS.map((t, i) => ({ ...t, order: i + 1 }));
  }
}

export const getTours = unstable_cache(fetchToursRaw, ["cms-get-tours"], {
  tags: [CMS_TAGS.tours],
  revalidate: 3600,
});

export async function getToursFresh(): Promise<CmsTour[]> {
  return fetchToursRaw();
}

export async function getTourBySlugCms(slug: string): Promise<CmsTour | null> {
  const tours = await getTours();
  return tours.find((t) => t.slug === slug) ?? null;
}

export async function getRelatedToursCms(
  slug: string,
  count = 3
): Promise<CmsTour[]> {
  const tours = await getTours();
  const current = tours.find((t) => t.slug === slug);
  if (!current) return tours.slice(0, count);
  const sameCategory = tours.filter(
    (t) => t.slug !== slug && t.primaryCategory === current.primaryCategory
  );
  const others = tours.filter(
    (t) => t.slug !== slug && t.primaryCategory !== current.primaryCategory
  );
  return [...sameCategory, ...others].slice(0, count);
}

export async function createTourCms(tour: CmsTour): Promise<CmsTour> {
  const db = await getDb();
  const col = db.collection<StoredTourDoc>("tours");
  const existing = await col.findOne({ slug: tour.slug });
  if (existing) {
    throw new Error(`A tour with slug "${tour.slug}" already exists.`);
  }
  const count = await col.countDocuments();
  const doc: StoredTourDoc = {
    ...tour,
    order: tour.order ?? count + 1,
    updatedAt: new Date().toISOString(),
  };
  await col.insertOne(doc);
  revalidateCms("tours", tour.slug);
  return stripMongoFields(doc as unknown as Record<string, unknown>) as unknown as CmsTour;
}

export async function updateTourCms(
  originalSlug: string,
  tour: CmsTour
): Promise<CmsTour> {
  const db = await getDb();
  const col = db.collection<StoredTourDoc>("tours");

  if (tour.slug !== originalSlug) {
    const conflict = await col.findOne({ slug: tour.slug });
    if (conflict) {
      throw new Error(`A tour with slug "${tour.slug}" already exists.`);
    }
  }

  const existing = await col.findOne({ slug: originalSlug });
  if (!existing) {
    throw new Error(`Tour "${originalSlug}" not found.`);
  }

  const updated: StoredTourDoc = {
    ...tour,
    order: tour.order ?? existing.order ?? 1,
    updatedAt: new Date().toISOString(),
  };

  await col.replaceOne({ slug: originalSlug }, updated);
  revalidateCms("tours", originalSlug);
  if (tour.slug !== originalSlug) {
    revalidateCms("tours", tour.slug);
  }
  return stripMongoFields(updated as unknown as Record<string, unknown>) as unknown as CmsTour;
}

export async function deleteTourCms(slug: string): Promise<void> {
  const db = await getDb();
  const col = db.collection<StoredTourDoc>("tours");
  const result = await col.deleteOne({ slug });
  if (result.deletedCount === 0) {
    throw new Error(`Tour "${slug}" not found.`);
  }
  revalidateCms("tours", slug);
}

// ============================================================================
// GALLERY
// ============================================================================

async function fetchGalleryRaw(): Promise<MediaAsset[]> {
  if (!hasMongoUri()) {
    return GALLERY_MEDIA;
  }
  try {
    const db = await getDb();
    const col = db.collection<StoredMediaDoc>("gallery");
    let docs = await col.find({}).sort({ index: 1 }).toArray();
    if (docs.length === 0) {
      await ensureSeeded();
      docs = await col.find({}).sort({ index: 1 }).toArray();
    }
    return docs.map((d) => stripMongoFields(d as unknown as Record<string, unknown>) as unknown as MediaAsset);
  } catch (err) {
    console.error("[CMS] Failed to fetch gallery from MongoDB, using fallback:", err);
    return GALLERY_MEDIA;
  }
}

export const getGallery = unstable_cache(fetchGalleryRaw, ["cms-get-gallery"], {
  tags: [CMS_TAGS.gallery],
  revalidate: 3600,
});

export async function getGalleryFresh(): Promise<MediaAsset[]> {
  return fetchGalleryRaw();
}

export async function createGalleryItemCms(
  item: Omit<MediaAsset, "id" | "index"> & { id?: string; index?: number }
): Promise<MediaAsset> {
  const db = await getDb();
  const col = db.collection<StoredMediaDoc>("gallery");
  const latest = await col.find({}).sort({ index: -1 }).limit(1).toArray();
  const nextIndex = (latest[0]?.index ?? 0) + 1;
  const id =
    item.id?.trim() ||
    String(nextIndex).padStart(2, "0") + "-" + Date.now().toString(36).slice(-4);

  const doc: StoredMediaDoc = {
    id,
    index: item.index ?? nextIndex,
    src: item.src,
    width: item.width || 960,
    height: item.height || 1280,
    alt: item.alt || item.caption || "High Atlas photograph",
    caption: item.caption || "High Atlas expedition photograph",
    location: item.location || "High Atlas, Morocco",
    category: item.category || "Berber Valleys",
    focalPoint: item.focalPoint || "50% 50%",
    aspectClass: item.aspectClass || "aspect-[4/5]",
    updatedAt: new Date().toISOString(),
  };

  await col.insertOne(doc);
  revalidateCms("gallery");
  return stripMongoFields(doc as unknown as Record<string, unknown>) as unknown as MediaAsset;
}

export async function updateGalleryItemCms(
  id: string,
  patch: Partial<MediaAsset>
): Promise<MediaAsset> {
  const db = await getDb();
  const col = db.collection<StoredMediaDoc>("gallery");
  const existing = await col.findOne({ id });
  if (!existing) {
    throw new Error(`Gallery photo "${id}" not found.`);
  }
  const updated: StoredMediaDoc = {
    ...(stripMongoFields(existing as unknown as Record<string, unknown>) as unknown as MediaAsset),
    ...patch,
    id: existing.id,
    updatedAt: new Date().toISOString(),
  };
  await col.replaceOne({ id }, updated);
  revalidateCms("gallery");
  return stripMongoFields(updated as unknown as Record<string, unknown>) as unknown as MediaAsset;
}

export async function deleteGalleryItemCms(id: string): Promise<MediaAsset> {
  const db = await getDb();
  const col = db.collection<StoredMediaDoc>("gallery");
  const existing = await col.findOne({ id });
  if (!existing) {
    throw new Error(`Gallery photo "${id}" not found.`);
  }
  await col.deleteOne({ id });
  revalidateCms("gallery");
  return stripMongoFields(existing as unknown as Record<string, unknown>) as unknown as MediaAsset;
}

// ============================================================================
// SITE SETTINGS (including Map)
// ============================================================================

function mergeSettings(raw?: Partial<SiteSettings>): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS;
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...raw,
    showPrices:
      typeof raw.showPrices === "boolean"
        ? raw.showPrices
        : DEFAULT_SITE_SETTINGS.showPrices,
    address: {
      ...DEFAULT_SITE_SETTINGS.address,
      ...(raw.address ?? {}),
    },
    social: {
      ...DEFAULT_SITE_SETTINGS.social,
      ...(raw.social ?? {}),
    },
    map: {
      ...DEFAULT_SITE_SETTINGS.map,
      ...(raw.map ?? {}),
    },
  };
}

async function fetchSiteSettingsRaw(): Promise<SiteSettings> {
  if (!hasMongoUri()) {
    return DEFAULT_SITE_SETTINGS;
  }
  try {
    const db = await getDb();
    const col = db.collection<SingleDoc<SiteSettings>>("settings");
    let doc = await col.findOne({ _id: "site_settings" });
    if (!doc) {
      await ensureSeeded();
      doc = await col.findOne({ _id: "site_settings" });
    }
    return mergeSettings(doc?.data);
  } catch (err) {
    console.error("[CMS] Failed to fetch site settings, using fallback:", err);
    return DEFAULT_SITE_SETTINGS;
  }
}

export const getSiteSettings = unstable_cache(
  fetchSiteSettingsRaw,
  ["cms-get-settings"],
  {
    tags: [CMS_TAGS.settings],
    revalidate: 3600,
  }
);

export async function getSiteSettingsFresh(): Promise<SiteSettings> {
  return fetchSiteSettingsRaw();
}

export async function updateSiteSettingsCms(
  next: SiteSettings
): Promise<SiteSettings> {
  const db = await getDb();
  const col = db.collection<SingleDoc<SiteSettings>>("settings");
  const merged = mergeSettings(next);
  merged.map.embedUrl = normalizeMapEmbedUrl(merged.map.embedUrl);
  merged.social.instagram = normalizeInstagramUrl(merged.social.instagram);

  await col.updateOne(
    { _id: "site_settings" },
    {
      $set: {
        data: merged,
        updatedAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  );

  revalidateCms("settings");
  return merged;
}

// ============================================================================
// HOMEPAGE CONTENT
// ============================================================================

function mergeHomepage(raw?: Partial<HomepageContent>): HomepageContent {
  if (!raw) return DEFAULT_HOMEPAGE_CONTENT;
  return {
    hero: {
      ...DEFAULT_HOMEPAGE_CONTENT.hero,
      ...(raw.hero ?? {}),
      slides:
        raw.hero?.slides && raw.hero.slides.length > 0
          ? raw.hero.slides
          : DEFAULT_HOMEPAGE_CONTENT.hero.slides,
    },
    experiencesSection: {
      ...DEFAULT_HOMEPAGE_CONTENT.experiencesSection,
      ...(raw.experiencesSection ?? {}),
    },
    brandStory: {
      ...DEFAULT_HOMEPAGE_CONTENT.brandStory,
      ...(raw.brandStory ?? {}),
    },
    expeditionBanner: {
      ...DEFAULT_HOMEPAGE_CONTENT.expeditionBanner,
      ...(raw.expeditionBanner ?? {}),
    },
    lookbookSection: {
      ...DEFAULT_HOMEPAGE_CONTENT.lookbookSection,
      ...(raw.lookbookSection ?? {}),
    },
    trustSection: {
      ...DEFAULT_HOMEPAGE_CONTENT.trustSection,
      ...(raw.trustSection ?? {}),
    },
    closingCta: {
      ...DEFAULT_HOMEPAGE_CONTENT.closingCta,
      ...(raw.closingCta ?? {}),
    },
  };
}

async function fetchHomepageRaw(): Promise<HomepageContent> {
  if (!hasMongoUri()) {
    return DEFAULT_HOMEPAGE_CONTENT;
  }
  try {
    const db = await getDb();
    const col = db.collection<SingleDoc<HomepageContent>>("homepage");
    let doc = await col.findOne({ _id: "homepage_content" });
    if (!doc) {
      await ensureSeeded();
      doc = await col.findOne({ _id: "homepage_content" });
    }
    return mergeHomepage(doc?.data);
  } catch (err) {
    console.error("[CMS] Failed to fetch homepage content, using fallback:", err);
    return DEFAULT_HOMEPAGE_CONTENT;
  }
}

export const getHomepageContent = unstable_cache(
  fetchHomepageRaw,
  ["cms-get-homepage"],
  {
    tags: [CMS_TAGS.homepage],
    revalidate: 3600,
  }
);

export async function getHomepageContentFresh(): Promise<HomepageContent> {
  return fetchHomepageRaw();
}

export async function updateHomepageContentCms(
  next: HomepageContent
): Promise<HomepageContent> {
  const db = await getDb();
  const col = db.collection<SingleDoc<HomepageContent>>("homepage");
  const merged = mergeHomepage(next);

  await col.updateOne(
    { _id: "homepage_content" },
    {
      $set: {
        data: merged,
        updatedAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  );

  revalidateCms("homepage");
  return merged;
}

// ============================================================================
// MEDIA HELPERS (works with dynamic gallery + direct URLs)
// ============================================================================

export function resolveTourMedia(
  idOrUrl: string,
  gallery: MediaAsset[]
): MediaAsset {
  const byId = gallery.find((m) => m.id === idOrUrl);
  if (byId) return byId;

  const bySrc = gallery.find((m) => m.src === idOrUrl);
  if (bySrc) return bySrc;

  if (idOrUrl.startsWith("/") || idOrUrl.startsWith("http")) {
    return {
      id: idOrUrl,
      index: 0,
      src: idOrUrl,
      width: 960,
      height: 1280,
      alt: "Morocco Wanderers High Atlas photograph",
      caption: "High Atlas Expedition",
      location: "High Atlas, Morocco",
      category: "Berber Valleys",
      focalPoint: "50% 50%",
      aspectClass: "aspect-[4/5]",
    };
  }

  return gallery[0] ?? GALLERY_MEDIA[0];
}

export function revalidateCms(
  scope: "tours" | "gallery" | "settings" | "homepage" | "all",
  slug?: string
): void {
  if (scope === "tours" || scope === "all") {
    revalidateTag(CMS_TAGS.tours);
    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/sitemap.xml");
    if (slug) {
      revalidatePath(`/tours/${slug}`);
    } else {
      revalidatePath("/tours/[slug]", "page");
    }
  }
  if (scope === "gallery" || scope === "all") {
    revalidateTag(CMS_TAGS.gallery);
    revalidatePath("/");
    revalidatePath("/gallery");
    revalidatePath("/contact");
    revalidatePath("/tours/[slug]", "page");
  }
  if (scope === "settings" || scope === "all") {
    revalidateTag(CMS_TAGS.settings);
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/gallery");
    revalidatePath("/tours/[slug]", "page");
  }
  if (scope === "homepage" || scope === "all") {
    revalidateTag(CMS_TAGS.homepage);
    revalidatePath("/");
  }
}

export interface SitemapTimestamps {
  home?: string;
  gallery?: string;
  contact?: string;
  tours: Record<string, string>;
}

async function fetchSitemapTimestampsRaw(): Promise<SitemapTimestamps> {
  if (!hasMongoUri()) {
    return { tours: {} };
  }
  try {
    const db = await getDb();
    const [tourDocs, galleryLatest, settingsDoc, homepageDoc] =
      await Promise.all([
        db
          .collection<StoredTourDoc>("tours")
          .find({}, { projection: { slug: 1, updatedAt: 1 } })
          .toArray(),
        db
          .collection<StoredMediaDoc>("gallery")
          .find({}, { projection: { updatedAt: 1 } })
          .sort({ updatedAt: -1 })
          .limit(1)
          .toArray(),
        db
          .collection<SingleDoc<SiteSettings>>("settings")
          .findOne({ _id: "site_settings" }, { projection: { updatedAt: 1 } }),
        db
          .collection<SingleDoc<HomepageContent>>("homepage")
          .findOne(
            { _id: "homepage_content" },
            { projection: { updatedAt: 1 } }
          ),
      ]);

    const tours: Record<string, string> = {};
    let latestTourDate: string | undefined;
    for (const doc of tourDocs) {
      if (doc.slug && doc.updatedAt) {
        tours[doc.slug] = doc.updatedAt;
        if (!latestTourDate || doc.updatedAt > latestTourDate) {
          latestTourDate = doc.updatedAt;
        }
      }
    }

    const homeCandidates = [
      homepageDoc?.updatedAt,
      settingsDoc?.updatedAt,
      latestTourDate,
    ].filter((v): v is string => Boolean(v));
    const home =
      homeCandidates.length > 0
        ? homeCandidates.sort().reverse()[0]
        : undefined;

    return {
      home,
      gallery: galleryLatest[0]?.updatedAt,
      contact: settingsDoc?.updatedAt,
      tours,
    };
  } catch (err) {
    console.error("[CMS] Failed to fetch sitemap timestamps:", err);
    return { tours: {} };
  }
}

export const getSitemapTimestamps = unstable_cache(
  fetchSitemapTimestampsRaw,
  ["cms-sitemap-timestamps"],
  {
    tags: [
      CMS_TAGS.tours,
      CMS_TAGS.gallery,
      CMS_TAGS.settings,
      CMS_TAGS.homepage,
    ],
    revalidate: 3600,
  }
);

export type { Tour, MediaAsset };
