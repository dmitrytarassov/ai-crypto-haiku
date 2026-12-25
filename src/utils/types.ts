export interface HaikuAttributes {
  trait_type: string;
  value: string;
}

export type HaikuInfo = {
  epoch: number;
  id: number;
  haiku: string;
  story: string;
  image: string;
  attributes: HaikuAttributes[];
  uri?: string;
  unavailable?: boolean;
};

export type SpecialRef = {
  id: number;
  epoch: number;
  uri: string;
};

export type Special = HaikuInfo & SpecialRef;

export type Collection = {
  current: number;
  epochs: {
    epoch: number;
    volume: number;
    size: number;
    priceString: string;
  }[];
  specials: Special[];
};

export type TokenMetadata = {
  description: string;
  story: string;
  image: string;
  attributes: HaikuAttributes[];
};
