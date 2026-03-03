export function getBestImage(imageField: any, fallback = 'https://picsum.photos/200') {
  if (!imageField) return fallback;

  if (typeof imageField === 'string') return imageField;

  if (Array.isArray(imageField) && imageField.length > 0) {
    let bestUrl: string | undefined;
    let bestWidth = 0;

    for (const item of imageField) {
      const url = item?.url ?? item?.link ?? item;
      if (!url) continue;

      // Try quality field first (e.g. "500x500"), then fall back to URL pattern
      let w = 0;
      if (item?.quality) {
        const m = String(item.quality).match(/(\d+)\s*x\s*(\d+)/i);
        if (m) w = parseInt(m[1], 10) || 0;
      }

      if (!w) {
        const m2 = String(url).match(/(\d+)x(\d+)/);
        if (m2) w = parseInt(m2[1], 10) || 0;
      }

      if (w > bestWidth) {
        bestWidth = w;
        bestUrl = url;
      }
    }

    // If we found a URL, try to return it. If it's a Saavn URL with a size token
    // like `-50x50.jpg`, try to replace that with `-500x500.jpg` to request higher-res.
    if (bestUrl) {
      try {
        const saavnMatch = bestUrl.match(/(.+)-(\d+x\d+)(\.[a-zA-Z0-9]+)$/);
        if (saavnMatch) {
          // prefer 500x500
          const upgraded = `${saavnMatch[1]}-500x500${saavnMatch[3]}`;
          return upgraded;
        }
      } catch (e) {
        // fallthrough
      }
      return bestUrl;
    }

    return (imageField[0]?.url ?? imageField[0]?.link ?? String(imageField[0])) ?? fallback;
  }

  // object with url/link
  if (typeof imageField === 'object') {
    return imageField.url ?? imageField.link ?? fallback;
  }

  return fallback;
}
