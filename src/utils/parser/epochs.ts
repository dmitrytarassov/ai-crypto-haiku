import { epoch1IPFS_metadata } from "@/utils/constants";
import { epoch1 } from "@/utils/parser/epoch1";
import { HaikuInfo, TokenMetadata } from "@/utils/types";

export const mapEpochUrlToLocal: {
  [key: string]: number;
} = {
  [epoch1IPFS_metadata]: 1,
};

export const mapLocalToEpochUrl: {
  [key: number]: string;
} = {
  1: epoch1IPFS_metadata,
};

const transform =
  (epoch: number) => (acc: EpochImages, el: TokenMetadata, index: number) => {
    const element: HaikuInfo = {
      epoch,
      id: index + 1,
      haiku: el.description,
      image: el.image,
      attributes: el.attributes,
      story: el.story,
    };
    acc[index + 1] = element;
    return acc;
  };

export const epochsData: EpochImagesData = {
  1: epoch1.reduce(transform(1), {}),
};

interface EpochImages {
  [id: number]: HaikuInfo;
}

interface EpochImagesData {
  [key: number]: EpochImages;
}

type MapHaikuIdToLocalId = {
  [epoch: number]: {
    [id: number]: string;
  };
};

const epochs: Array<TokenMetadata[]> = [epoch1];

export const mapHaikuIdToLocalId: MapHaikuIdToLocalId = epochs.reduce(
  (acc: MapHaikuIdToLocalId, value: TokenMetadata[], id) => {
    const _value: { [id: number]: string } = value.reduce(
      (acc: { [id: number]: string }, el, i) => {
        const [_id] = el.image.split("/").reverse();
        acc[i + 1] = _id.replace(/\D/g, "");
        return acc;
      },
      {},
    );

    acc[id + 1] = _value;

    return acc;
  },
  {},
);
