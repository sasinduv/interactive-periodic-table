import type {
  BowserinatorElement,
  EnrichedElementImage,
  PubChemField,
  PubChemSectionSummary,
  WikiSummary,
} from '../types/research';

const BOWSERINATOR_URL =
  'https://raw.githubusercontent.com/Bowserinator/Periodic-Table-JSON/master/PeriodicTableJSON.json';

const WIKI_TITLE_OVERRIDES: Record<number, string> = {
  80: 'Mercury_(element)',
};

let bowserCachePromise: Promise<Map<number, BowserinatorElement>> | null = null;

function readSession<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeSession<T>(key: string, value: T): void {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export async function fetchBowserinatorElement(
  atomicNumber: number,
): Promise<BowserinatorElement | null> {
  if (!bowserCachePromise) {
    bowserCachePromise = fetch(BOWSERINATOR_URL)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as { elements: BowserinatorElement[] };
        const map = new Map<number, BowserinatorElement>();
        for (const el of json.elements) map.set(el.number, el);
        return map;
      })
      .catch(() => new Map<number, BowserinatorElement>());
  }
  const map = await bowserCachePromise;
  return map.get(atomicNumber) ?? null;
}

export async function fetchWikipediaSummary(
  atomicNumber: number,
  name: string,
): Promise<WikiSummary | null> {
  const cacheKey = `pt_wiki_${atomicNumber}`;
  const cached = readSession<WikiSummary>(cacheKey);
  if (cached) return cached;

  const firstTitle = WIKI_TITLE_OVERRIDES[atomicNumber] ?? name;
  const fetchByTitle = async (title: string): Promise<WikiSummary | null> => {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
    );
    if (!res.ok) return null;
    return (await res.json()) as WikiSummary;
  };

  try {
    let data = await fetchByTitle(firstTitle);
    if (data?.type === 'disambiguation' && !WIKI_TITLE_OVERRIDES[atomicNumber]) {
      data = await fetchByTitle(`${name}_(element)`);
    }
    if (data) writeSession(cacheKey, data);
    return data;
  } catch {
    return null;
  }
}

// Safely extract human-readable text from PubChem PUG-View JSON Value objects
interface RawPubChemNode {
  TOCHeading?: string;
  Information?: Array<{
    Name?: string;
    Value?: {
      StringWithMarkup?: Array<{ String?: string }>;
      Number?: number[];
      Unit?: string;
    };
  }>;
  Section?: RawPubChemNode[];
}

const TARGET_HEADINGS = [
  'atomic',
  'isotope',
  'physical',
  'ionization',
  'electronegativity',
  'electron affinity',
  'oxidation',
  'crystal',
  'magnetic',
  'hazard',
  'safety',
  'history',
  'discovery',
  'occurrence',
];

function extractFields(node: RawPubChemNode, out: PubChemField[], maxFields = 14): void {
  if (out.length >= maxFields) return;
  for (const info of node.Information ?? []) {
    if (out.length >= maxFields) return;
    const label = info.Name?.trim() || node.TOCHeading?.trim() || 'Property';
    const strVal = info.Value?.StringWithMarkup?.map((s) => s.String)
      .filter(Boolean)
      .join(' ');
    const numVal = info.Value?.Number?.length
      ? `${info.Value.Number.join(', ')}${info.Value.Unit ? ` ${info.Value.Unit}` : ''}`
      : '';
    const value = (strVal || numVal || '').replace(/\s+/g, ' ').trim();
    if (value && value.length <= 280) {
      out.push({ label, value });
    }
  }
}

function collectPubChemSections(
  nodes: RawPubChemNode[],
  results: PubChemSectionSummary[],
): void {
  for (const node of nodes) {
    const heading = node.TOCHeading?.trim() ?? '';
    const lower = heading.toLowerCase();
    if (
      heading &&
      TARGET_HEADINGS.some((kw) => lower.includes(kw)) &&
      results.length < 6
    ) {
      const fields: PubChemField[] = [];
      extractFields(node, fields);
      for (const child of node.Section ?? []) extractFields(child, fields);
      if (fields.length > 0) {
        results.push({ heading, fields: fields.slice(0, 12) });
        continue;
      }
    }
    if (node.Section?.length) collectPubChemSections(node.Section, results);
  }
}

export async function fetchPubChemSections(
  atomicNumber: number,
): Promise<PubChemSectionSummary[]> {
  const cacheKey = `pt_pubchem_${atomicNumber}`;
  const cached = readSession<PubChemSectionSummary[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(
      `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/element/${atomicNumber}/JSON`,
    );
    // PubChem may return HTTP 503 with an HTML body under load
    if (!res.ok) return [];
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('json')) return [];

    const json = (await res.json()) as { Record?: { Section?: RawPubChemNode[] } };
    const sections: PubChemSectionSummary[] = [];
    collectPubChemSections(json.Record?.Section ?? [], sections);
    writeSession(cacheKey, sections);
    return sections;
  } catch {
    return [];
  }
}

// Build ordered image candidates (curated specimen photo first, Wikipedia fallback second)
export function buildImageCandidates(
  elementName: string,
  bowser: BowserinatorElement | null,
  wiki: WikiSummary | null,
): EnrichedElementImage[] {
  const list: EnrichedElementImage[] = [];
  if (bowser?.image?.url && /^https?:\/\//i.test(bowser.image.url)) {
    list.push({
      url: bowser.image.url,
      alt: bowser.image.title || `Photograph of ${elementName}`,
      sourceLabel: 'Wikimedia Commons / Images of Elements',
      attribution: bowser.image.attribution,
      sourceUrl: bowser.source,
    });
  }
  const wikiUrl = wiki?.thumbnail?.source || wiki?.originalimage?.source;
  if (wikiUrl && !list.some((item) => item.url === wikiUrl)) {
    list.push({
      url: wikiUrl,
      alt: wiki?.description || `Wikipedia image for ${elementName}`,
      sourceLabel: 'Wikipedia REST API',
      attribution: 'CC BY-SA (via Wikimedia)',
      sourceUrl: wiki?.content_urls?.desktop?.page,
    });
  }
  return list;
}