export interface PublicBranch {
  id: string;
  name: string;
  phone: string;
  whatsapp: string | null;
  google_maps_url: string | null;
  address: string | null;
}

// Owner-confirmed contact information used when the database is unavailable.
export const fallbackBranches: PublicBranch[] = [
  { id: '99999999-9999-9999-9999-999999999991', name: 'Korattur (Bus Terminus)', phone: '+919840577561', whatsapp: '+919840577561', google_maps_url: 'https://share.google/j4mzEfa6xKWc6cEn8', address: null },
  { id: '99999999-9999-9999-9999-999999999992', name: 'Korattur (Near BV KG Block)', phone: '+919677112878', whatsapp: '+919677112878', google_maps_url: 'https://share.google/hlb26qSrDnSRx4HLl', address: null },
];
