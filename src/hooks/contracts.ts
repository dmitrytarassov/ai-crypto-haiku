import { Contract, type BrowserProvider, type JsonRpcProvider } from "ethers";

import { readMainnet } from "@/collection/rpc";
import { chainId } from "@/utils/constants";
import { getContractAddress, getHaikuInfo } from "@/utils/haiku";
import { ownedWorks } from "@/utils/parser/specials";
import type { Special } from "@/utils/types";

const abi = [
  "function getAllTokensOwnedByAccount(address) view returns (string[])",
  "function ownerOf(uint256) view returns (address)",
  "function mint() payable",
];

export async function readWallet(
  account: string,
  specials: Special[],
  provider?: BrowserProvider,
) {
  async function read(reader: BrowserProvider | JsonRpcProvider) {
    const contract = new Contract(getContractAddress(), abi, reader);
    const urls = (await contract.getAllTokensOwnedByAccount(
      account,
    )) as string[];
    const owned = await ownedWorks(urls, specials, getHaikuInfo, async (id) => {
      const owner: string = await contract.ownerOf(id);
      return owner.toLowerCase() === account.toLowerCase();
    });
    return { account, owned };
  }
  return provider ? read(provider) : readMainnet(read);
}

export async function mintHaiku(
  provider: BrowserProvider,
  account: string,
  price: string,
) {
  const network = await provider.getNetwork();
  if (network.chainId !== BigInt(chainId))
    throw new Error("Select Ethereum Mainnet.");
  const signer = await provider.getSigner(account);
  const contract = new Contract(getContractAddress(), abi, signer);
  return contract.mint({ value: BigInt(price) });
}
