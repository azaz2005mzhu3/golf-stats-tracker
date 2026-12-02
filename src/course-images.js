const COMMONS_API_URL = "https://commons.wikimedia.org/w/api.php";
const THUMBNAIL_HOSTS = new Set(["thumb.wikimedia.org", "upload.wikimedia.org"]);
const COMMONS_PAGE_HOSTS = new Set(["commons.wikimedia.org"]);
const COURSE_STOP_WORDS = new Set(["the", "golf", "course", "club", "country"]);

function safeHttpsUrl(value, allowedHosts) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && allowedHosts.has(url.hostname) ? url.href : "";
  } catch {
    return "";
  }
}

function metadataText(value) {
  return typeof value === "string"
    ? value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim()
    : "";
}

function normalizeText(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export async function searchCourseImage(courseName, signal) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `${courseName.trim()} golf course`,
    gsrnamespace: "6",
    gsrlimit: "10",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "960",
    format: "json",
    origin: "*"
  });
  const response = await fetch(`${COMMONS_API_URL}?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Wikimedia Commons search failed with HTTP ${response.status}.`);
  }

  const data = await response.json();
  const queryTerms = normalizeText(courseName)
    .split(" ")
    .filter((term) => term.length > 2 && !COURSE_STOP_WORDS.has(term));
  const candidates = Object.values(data.query?.pages ?? [])
    .map((page, index) => {
      const imageInfo = page.imageinfo?.[0];
      const imageUrl = safeHttpsUrl(imageInfo?.thumburl, THUMBNAIL_HOSTS);
      const pageUrl = safeHttpsUrl(
        imageInfo?.descriptionurl,
        COMMONS_PAGE_HOSTS
      );
      if (!imageUrl || !pageUrl) return null;

      const metadata = imageInfo.extmetadata ?? {};
      const title = page.title.replace(/^File:/i, "");
      const searchableText = normalizeText([
        title,
        metadataText(metadata.ImageDescription?.value),
        metadataText(metadata.Categories?.value)
      ].join(" "));
      const score = queryTerms.reduce(
        (total, term) => total + (searchableText.includes(term) ? 1 : 0),
        0
      );

      return {
        index,
        score,
        imageUrl,
        pageUrl,
        title,
        artist: metadataText(metadata.Artist?.value),
        license: metadataText(metadata.LicenseShortName?.value)
      };
    })
    .filter((candidate) => candidate && (queryTerms.length === 0 || candidate.score > 0))
    .sort((a, b) => b.score - a.score || a.index - b.index);

  return candidates[0] ?? null;
}
