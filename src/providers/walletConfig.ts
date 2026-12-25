import { connectorsForWallets } from "@rainbow-me/rainbowkit";
import { injectedWallet } from "@rainbow-me/rainbowkit/wallets";
import { fallback, http } from "viem";
import { createConfig } from "wagmi";
import { mainnet } from "wagmi/chains";

export const appName = "Crypto Haiku";

export function createWalletConfig(endpoints: readonly string[]) {
  return createConfig({
    chains: [mainnet],
    multiInjectedProviderDiscovery: true,
    connectors: connectorsForWallets(
      [{ groupName: "Browser extensions", wallets: [injectedWallet] }],
      // RainbowKit requires this field. The injected connector ignores it.
      { appName, projectId: "" },
    ),
    transports: {
      [mainnet.id]: fallback(endpoints.map((url) => http(url))),
    },
  });
}

declare module "wagmi" {
  interface Register {
    config: ReturnType<typeof createWalletConfig>;
  }
}
