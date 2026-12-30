export function isCloudinaryUrl(url) {
  return typeof url === "string" && url.includes("res.cloudinary.com");
}

/**
 * Generates an instant, lightweight JPG thumbnail from a Cloudinary video URL
 * using server-side frame extraction (so_1.5, q_auto, w_540) without extra uploads.
 */
export function getCloudinaryVideoPosterUrl(url, width = 540) {
  if (!isCloudinaryUrl(url) || !url.includes("/video/upload/")) {
    return "";
  }
  const [baseAndPrefix, rest] = url.split("/video/upload/");
  if (!rest) return "";

  const cleanRest = rest
    .replace(/\.[a-z0-9]+(\?.*)?$/i, ".jpg$1")
    // Strip any existing transformation segments before v<num>/ so transforms don't stack
    .replace(/^([^/]*,[^/]*\/)+(?=(?:v\d+\/|forever_dreams\/))/i, "");

  return `${baseAndPrefix}/video/upload/so_1.5,w_${width},c_limit,q_auto,f_jpg/${cleanRest}`;
}

/**
 * Serves optimized responsive WebP/AVIF + auto quality images via Cloudinary transforms.
 */
export function getOptimizedImageUrl(url, width = 800) {
  if (!isCloudinaryUrl(url) || !url.includes("/image/upload/")) {
    return url || "";
  }
  const [baseAndPrefix, rest] = url.split("/image/upload/");
  if (!rest) return url;

  const cleanRest = rest.replace(/^([^/]*,[^/]*\/)+(?=(?:v\d+\/|forever_dreams\/))/i, "");
  return `${baseAndPrefix}/image/upload/f_auto,q_auto:good,w_${width},c_limit/${cleanRest}`;
}

/**
 * Optimizes unedited phone videos uploaded directly via Admin Panel without burning extra
 * Cloudinary transform credits on already compressed Glossix showcase reels.
 */
export function getOptimizedVideoUrl(url, { isEditedShowcase = false, rawPhoneUpload = false } = {}) {
  if (!url || !isCloudinaryUrl(url) || !url.includes("/video/upload/")) {
    return url || "";
  }
  if (isEditedShowcase && !rawPhoneUpload) {
    return url;
  }
  if (!rawPhoneUpload) {
    return url;
  }
  const [baseAndPrefix, rest] = url.split("/video/upload/");
  if (!rest) return url;
  const cleanRest = rest.replace(/^([^/]*,[^/]*\/)+(?=(?:v\d+\/|forever_dreams\/))/i, "");
  return `${baseAndPrefix}/video/upload/f_mp4,vc_h264,w_720,c_limit,q_auto:good/${cleanRest}`;
}
