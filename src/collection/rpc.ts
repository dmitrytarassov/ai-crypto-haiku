import { FetchRequest, JsonRpcProvider } from "ethers";

import { chainId } from "@/utils/constants";

export const endpoints = [
  ...new Set(
    [
      import.meta.env.VITE_ETH_RPC_URL?.trim() ?? "",
      "https://ethereum-rpc.publicnode.com",
      "https://1rpc.io/eth",
    ].filter(Boolean),
  ),
];

// A failed endpoint must not mix two different snapshots of the collection.
export async function readMainnet<T>(
  read: (provider: JsonRpcProvider) => Promise<T>,
): Promise<T> {
  let failure: unknown;
  for (const url of endpoints) {
    const request = new FetchRequest(url);
    request.timeout = 6000;
    const provider = new JsonRpcProvider(request, Number(chainId), {
      staticNetwork: true,
      batchMaxCount: 10,
    });
    try {
      const network = await provider.send("eth_chainId", []);
      if (Number(network) !== Number(chainId))
        throw new Error("The RPC uses a different network.");
      return await read(provider);
    } catch (error) {
      failure = error;
    } finally {
      provider.destroy();
    }
  }
  throw failure;
}
