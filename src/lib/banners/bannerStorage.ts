import { db } from "@/lib/db";
import cloudinary from "cloudinary";
import path from "path";

const cloudName =
  process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_NAME;
const cloudKey = process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_API;
const cloudSecret =
  process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET;

if (cloudName && cloudKey && cloudSecret) {
  cloudinary.v2.config({
    cloud_name: cloudName,
    api_key: cloudKey,
    api_secret: cloudSecret,
  });
}

export function getMimeTypeFromExt(
  fileName: string,
  fallbackType?: string
): string {
  if (fallbackType && fallbackType.startsWith("image/")) {
    return fallbackType;
  }
  const ext = path.extname(fileName).toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    case ".svg":
      return "image/svg+xml";
    case ".avif":
      return "image/avif";
    default:
      return "image/png";
  }
}

export async function uploadBufferToCloudinaryOrDataUrl(
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  if (cloudName && cloudKey && cloudSecret) {
    try {
      const uploadedUrl = await new Promise<string>((resolve, reject) => {
        cloudinary.v2.uploader
          .upload_stream(
            {
              folder: "rk444_banners",
              resource_type: "image",
              unique_filename: true,
              overwrite: false,
            },
            (error, result) => {
              if (error || !result?.secure_url) {
                reject(error || new Error("Cloudinary upload returned no URL"));
              } else {
                resolve(result.secure_url);
              }
            }
          )
          .end(buffer);
      });
      return uploadedUrl;
    } catch (err) {
      console.warn(
        "[banners] Cloudinary upload failed, falling back to persistent data URL:",
        err
      );
    }
  }

  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

export async function syncActiveBannersToSiteSettings() {
  try {
    const activeBanners = await db.banner.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    const urls = activeBanners.map((b) => b.imageUrl);

    const site = await db.siteSetting.findFirst();
    if (site) {
      await db.siteSetting.update({
        where: { id: site.id },
        data: { sliderImages: urls },
      });
    } else {
      await db.siteSetting.create({
        data: { sliderImages: urls },
      });
    }
    return urls;
  } catch (err) {
    console.error("Failed to sync banners to SiteSetting:", err);
    return [];
  }
}
