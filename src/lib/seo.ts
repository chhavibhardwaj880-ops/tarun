export function updatePageSeo(params: {
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | null;
}) {
  document.title = params.title;

  setMeta('name', 'description', params.description);
  setMeta('property', 'og:title', params.title);
  setMeta('property', 'og:description', params.description);
  setMeta('property', 'og:type', params.type ?? 'website');
  setMeta('name', 'twitter:title', params.title);
  setMeta('name', 'twitter:description', params.description);

  const canonicalUrl = window.location.origin + window.location.pathname;
  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;
  setMeta('property', 'og:url', canonicalUrl);

  if (params.image) {
    const absImage = params.image.startsWith('http')
      ? params.image
      : `${window.location.origin}${params.image}`;
    setMeta('property', 'og:image', absImage);
    setMeta('name', 'twitter:image', absImage);
  }

  const scriptId = 'cbg-dynamic-jsonld';
  const existing = document.getElementById(scriptId);
  if (params.jsonLd) {
    const el = existing || document.createElement('script');
    el.id = scriptId;
    el.setAttribute('type', 'application/ld+json');
    el.textContent = JSON.stringify(params.jsonLd);
    if (!existing) document.head.appendChild(el);
  } else if (existing) {
    existing.remove();
  }
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let meta = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attr, key);
    document.head.appendChild(meta);
  }
  meta.content = content;
}
