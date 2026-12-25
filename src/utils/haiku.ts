import { contractAddress } from "@/utils/constants";
import {
  epochsData,
  mapEpochUrlToLocal,
  mapHaikuIdToLocalId,
  mapLocalToEpochUrl,
} from "@/utils/parser/epochs";
import { HaikuInfo } from "@/utils/types";

export const getHaikuInfo = (url: string): HaikuInfo | undefined => {
  const [_id, epoch] = `//${url}`.split("/").reverse();
  const id = _id.replace(".json", "");

  const index = mapEpochUrlToLocal[epoch];
  if (!index) {
    return undefined;
  }
  const metadata = epochsData[index]?.[+id];
  if (!metadata) return undefined;
  const [file, hash] = metadata.image.split("/").reverse();
  return {
    ...metadata,
    image: "/" + hash + "/" + file.replace(/\.png$/, ".jpg"),
  };
};

export const getEpochHaiku = (epoch: number): HaikuInfo[] => {
  const list: HaikuInfo[] = [];

  const hash = mapLocalToEpochUrl[epoch];

  if (hash) {
    const keys = Object.keys(epochsData[epoch] || {});
    for (const key of keys) {
      const element = getHaikuInfo(`/${hash}/${key}`);
      if (element) {
        list.push(element);
      }
    }
  }

  return list;
};

export const blurHaikuImage = (epoch: number, id: number): string => {
  const localId = mapHaikuIdToLocalId[epoch]?.[id];

  if (localId) {
    return `/prerender_${epoch}/${localId}.jpg`;
  }
  return "/default.jpg";
};

export const blurHaikuText = (story: string): string => {
  let i = 0;
  return story
    .split("\n")
    .map((line) =>
      line
        .split(" ")
        .map((word) => (i++ % 3 === 1 ? word : "*".repeat(word.length)))
        .join(" "),
    )
    .join("\n");
};

export const getContractAddress = () => contractAddress;
