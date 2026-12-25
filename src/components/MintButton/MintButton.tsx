import { useState } from "react";
import { useAccount } from "wagmi";
import { mainnet } from "wagmi/chains";

import styles from "./MintButton.module.scss";

import Button from "@/components/Button/Button";
import ConnectButton from "@/components/ConnectButton/ConnectButton";
import { useHaiku } from "@/hooks/useHaiku";
import { nativeCurrency } from "@/utils/constants";

export default function MintButton() {
  const { isConnected, chainId } = useAccount();
  const { epochs, mint, canSign } = useHaiku();
  const [busy, setBusy] = useState(false);
  if (!epochs.current.canMint) return <p>This epoch has ended.</p>;
  async function submit() {
    setBusy(true);
    try {
      await mint();
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={styles.block}>
      {!isConnected || chainId !== mainnet.id ? (
        <ConnectButton />
      ) : (
        <Button
          className={styles.button}
          onClick={submit}
          disabled={busy || !canSign}
        >
          {busy ? "Minting…" : "Mint haiku"}
        </Button>
      )}
      <p className={styles.price}>
        Price: {epochs.current.price} {nativeCurrency.symbol}
      </p>
      <p className={styles.spoiler}>
        Another collector can mint this haiku before your transaction completes.
      </p>
    </div>
  );
}
