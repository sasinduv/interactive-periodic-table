export interface EnrichedElementImage {
  url: string;
  alt: string;
  sourceLabel: string;
  attribution?: string;
  sourceUrl?: string;
}

export interface BowserinatorElement {
  number: number;
  name: string;
  symbol: string;
  appearance: string | null;
  category: string;
  density: number | null;              // g/L for gases, g/cm³ for solids/liquids
  molar_heat: number | null;           // J/(mol·K)
  electron_affinity: number | null;    // kJ/mol
  ionization_energies: number[];       // Successive IEs in kJ/mol (1st, 2nd, ...)
  electron_configuration: string;      // Full unabbreviated configuration
  electron_configuration_semantic: string;
  electronegativity_pauling: number | null;
  discovered_by: string | null;
  named_by: string | null;
  melt: number | null;                 // K
  boil: number | null;                 // K
  spectral_img: string | null;
  summary: string;
  source: string;
  image?: {
    title?: string;
    url?: string;
    attribution?: string;
  };
}

export interface WikiSummary {
  type?: string;
  title: string;
  description?: string;
  extract?: string;
  thumbnail?: { source: string; width: number; height: number };
  originalimage?: { source: string; width: number; height: number };
  content_urls?: { desktop?: { page?: string } };
}

export interface PubChemField {
  label: string;
  value: string;
}

export interface PubChemSectionSummary {
  heading: string;
  fields: PubChemField[];
}