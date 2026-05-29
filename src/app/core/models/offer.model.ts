export interface OfferCoverages {
  hospi: number;
  dental: number;
  basicCare: number;
  privateRoom: number;
  optical: number;
  alternativeMedicine: number;
}

export interface Offer {
  id: string;
  companyCode: string;
  companyName: string;
  formulaName: string;
  rate: number;
  coverages: OfferCoverages;
  stars: 1 | 2 | 3;
  isRecommended: boolean;
}

export type OfferSortBy = 'price' | 'stars';
