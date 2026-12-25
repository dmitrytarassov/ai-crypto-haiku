import { Contract, type JsonRpcProvider } from "ethers";

import { readCollection } from "./readCollection";
import { readMainnet } from "./rpc";

import { contractAddress } from "@/utils/constants";
import { fetchMetadata } from "@/utils/ipfs";
import { loadSpecials } from "@/utils/parser/specials";
import type { Collection } from "@/utils/types";

const abi = [
  "function currentEpoch() view returns (uint256)",
  "function epochs(uint256) view returns (uint256 size, uint256 volume, uint256 price, string baseURL)",
  "function specials(uint256) view returns (string)",
  "function tokenURI(uint256) view returns (string)",
  "function tokenIdToEpoch(uint256) view returns (uint256)",
];

async function snapshot(provider: JsonRpcProvider) {
  const blockTag = await provider.getBlockNumber();
  const contract = new Contract(contractAddress, abi, provider);
  return readCollection({
    currentEpoch: () => contract.currentEpoch({ blockTag }),
    epochs: (id) => contract.epochs(id, { blockTag }),
    specials: (id) => contract.specials(id, { blockTag }),
    tokenURI: (id) => contract.tokenURI(id, { blockTag }),
    tokenIdToEpoch: (id) => contract.tokenIdToEpoch(id, { blockTag }),
  });
}

let cached: Collection | undefined;
let pending: Promise<Collection> | undefined;

async function refreshCollection(): Promise<Collection> {
  const chain = await readMainnet(snapshot);
  const specials = await loadSpecials(
    chain.specials,
    fetchMetadata,
    cached?.specials,
  );
  cached = { ...chain, specials };
  return cached;
}

export function loadCollection() {
  pending ??= refreshCollection().finally(() => {
    pending = undefined;
  });
  return pending;
}
