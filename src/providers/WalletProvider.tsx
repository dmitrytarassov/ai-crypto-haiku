import "@rainbow-me/rainbowkit/styles.css";
import { darkTheme, RainbowKitProvider } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { WagmiProvider } from "wagmi";
import { mainnet } from "wagmi/chains";

import { appName, createWalletConfig } from "./walletConfig";

import { endpoints } from "@/collection/rpc";

const wagmiConfig = createWalletConfig(endpoints);
const queryClient = new QueryClient();
const theme = darkTheme({
  accentColor: "#94fbd1",
  accentColorForeground: "#020c0a",
  borderRadius: "small",
  fontStack: "system",
  overlayBlur: "small",
});

export default function WalletProvider({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          appInfo={{ appName }}
          theme={theme}
          modalSize="compact"
          initialChain={mainnet}
        >
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
