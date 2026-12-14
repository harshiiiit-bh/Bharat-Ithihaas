// Core historical record schemas.
// Every record type shares a provenance model so the data-quality dashboard
// can validate sourcing and verification status.

export type VerificationStatus =
  | 'verified'          // multiple independent reliable sources agree
  | 'documented'        // well-attested in standard scholarship
  | 'scholarly-debate'  // academic consensus exists but details are contested
  | 'traditional'       // traditional/religious account, not independently verified
  | 'approximate'       // dates or extents are approximate
  | 'disputed';         // actively disputed or conflicting accounts

export type Certainty = 'fact' | 'interpretation' | 'tradition' | 'hypothesis';

export interface SourceRef {
  /** Short human-readable citation, e.g. "RS Sharma, India's Ancient Past (2005)" */
  citation: string;
  /** Optional direct URL to the source or a digitised copy */
  url?: string;
  /** Publication or record date, if known */
  date?: string;
  /** What kind of source this is */
  kind:
    | 'archaeological'
    | 'epigraphic'
    | 'numismatic'
    | 'archival'
    | 'gazette'
    | 'parliamentary'
    | 'constitutional'
    | 'university'
    | 'book'
    | 'institutional'
    | 'unesco'
    | 'museum'
    | 'encyclopaedic'
    | 'other';
}

export interface HistoryRecordBase {
  /** Stable, unique identifier, e.g. "battle-panipat-1761" */
  id: string;
  /** Canonical historical name */
  name: string;
  /** Alternative names, transliterations, historical spellings */
  altNames?: string[];
  /** Start year as signed integer (negative = BCE). Approximate if `approximate` is true. */
  startYear: number;
  /** End year for ranges; omitted for point-in-time events */
  endYear?: number;
  /** True if the date is an approximation (e.g. c. 261 BCE) */
  approximate?: boolean;
  /** Display date string, e.g. "14 January 1761" */
  dateLabel?: string;
  /** Broad region: north, south, east, west, central, northeast, himalaya, islands, overseas */
  region: string;
  /** Historical context: one or two sentences setting the scene */
  context: string;
  /** Key personalities involved */
  personalities?: string[];
  /** Political and social background */
  background?: string;
  /** Key developments */
  developments?: string[];
  /** Historical consequences */
  consequences?: string[];
  /** Primary and secondary references */
  sources: SourceRef[];
  /** Verification status */
  status: VerificationStatus;
  /** Last reviewed date (ISO YYYY-MM-DD) */
  lastReviewed: string;
  /** Distinguishes documented fact from interpretation etc. */
  certainty?: Certainty;
  /** Free-text notes about disputed chronology or interpretations */
  disputes?: string[];
  /** Related record ids or topic names */
  related?: string[];
  /** Optional thematic tags */
  tags?: string[];
}

export interface GeoPoint {
  name: string;
  lat: number;
  lng: number;
  modern?: string;
}

export interface BattleRecord extends HistoryRecordBase {
  kind: 'battle' | 'war' | 'campaign' | 'siege' | 'rebellion' | 'operation';
  location: GeoPoint;
  belligerents?: { side: string; forces?: string[] }[];
  commanders?: string[];
  objectives?: string[];
  course?: string;
  outcome?: {
    summary: string;
    result: 'victory' | 'defeat' | 'inconclusive' | 'treaty' | 'other';
    winner?: string;
  };
  significance?: string;
  interpretations?: string[];
  mapsNote?: string;
}

export type ConflictCategory = BattleRecord['kind'];

export interface DynastyRecord extends HistoryRecordBase {
  capital?: string[];
  aka?: string[];
  rulers?: { name: string; reign: string; note?: string }[];
  administration?: string;
  expansion?: string;
  decline?: string;
  contemporaries?: string[];
  territoryNote?: string;
}

export interface RulerRecord extends HistoryRecordBase {
  dynasty: string;
  reign: string;
  reignStart?: number;
  reignEnd?: number;
  administration?: string;
  diplomacy?: string;
  military?: string;
  culture?: string;
  achievements?: string[];
  debates?: string[];
}

export interface MonumentRecord extends HistoryRecordBase {
  type:
    | 'temple'
    | 'fort'
    | 'tomb'
    | 'mosque'
    | 'monastery'
    | 'palace'
    | 'stepwell'
    | 'stupa'
    | 'inscription'
    | 'archaeological-site'
    | 'cave'
    | 'pillar'
    | 'other';
  location: GeoPoint;
  builtBy?: string;
  period?: string;
  architecture?: string;
  significance?: string;
  unesco?: boolean;
  siteType?: string;
}

export interface TreatyRecord extends HistoryRecordBase {
  parties?: string[];
  signatories?: string[];
  terms?: string[];
  significance?: string;
}

export interface MilitaryOperationRecord extends HistoryRecordBase {
  /** Official name, e.g. "Operation Vijay" */
  officialName?: string;
  services: string[];
  theatre: string;
  location?: { name: string; lat?: number; lng?: number };
  duration?: string;
  objectives?: string[];
  overview?: string;
  outcome?: string;
  strategicConsequences?: string;
  humanitarian?: string;
  controversies?: string[];
  recordType: 'operation' | 'deployment' | 'mobilisation' | 'battle' | 'peacekeeping' | 'humanitarian';
}

export interface DocumentRecord extends HistoryRecordBase {
  docType: 'constitution' | 'inscription' | 'treaty' | 'correspondence' | 'gazette' | 'archival-photo' | 'manuscript' | 'other';
  repository?: string;
  accessUrl?: string;
  excerpt?: string;
}

export interface DatasetMeta {
  id: string;
  title: string;
  description: string;
  version: string;
  lastReviewed: string;
  sources: SourceRef[];
}
