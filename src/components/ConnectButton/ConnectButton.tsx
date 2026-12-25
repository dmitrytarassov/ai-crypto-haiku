import { ConnectButton as RainbowConnectButton } from "@rainbow-me/rainbowkit";
import { toast } from "react-toastify";
import { useConnectors } from "wagmi";

import Button from "@/components/Button/Button";

export default function ConnectButton() {
  const connectors = useConnectors();
  return (
    <RainbowConnectButton.Custom>
      {({
        account,
        chain,
        mounted,
        openConnectModal,
        openAccountModal,
        openChainModal,
      }) => {
        if (!mounted || !account || !chain) {
          async function connect() {
            const providers = await Promise.all(
              connectors.map((connector) =>
                connector.getProvider().catch(() => undefined),
              ),
            );
            if (providers.some(Boolean)) openConnectModal();
            else toast.info("Install or enable a browser wallet to connect.");
          }
          return (
            <Button onClick={connect} disabled={!mounted}>
              [ connect wallet ]
            </Button>
          );
        }
        if (chain.unsupported) {
          return (
            <Button onClick={openChainModal}>[ switch to Ethereum ]</Button>
          );
        }
        return (
          <Button onClick={openAccountModal}>[ {account.displayName} ]</Button>
        );
      }}
    </RainbowConnectButton.Custom>
  );
}
