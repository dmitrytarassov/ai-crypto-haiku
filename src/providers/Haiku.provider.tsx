import { BrowserProvider, formatEther, isError } from "ethers";
import {
  createContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "react-toastify";
import { useAccount, useConnectorClient } from "wagmi";
import { mainnet } from "wagmi/chains";

import { loadCollection } from "@/collection/loadCollection";
import ToastTransaction from "@/components/ToastTransaction/ToastTransaction";
import { mintHaiku, readWallet } from "@/hooks/contracts";
import type { Collection, HaikuInfo, Special } from "@/utils/types";

export interface IEpochInfo {
  loaded: boolean;
  epoch?: number;
  volume?: number;
  size?: number;
  canMint?: boolean;
  price?: string;
  priceString?: string;
}

interface IHaikuContext {
  owned: (HaikuInfo | undefined)[];
  walletError: boolean;
  walletLoading: boolean;
  epochs: Record<string, IEpochInfo>;
  specials: Special[];
  collectionError: boolean;
  canSign: boolean;
  mint: () => Promise<void>;
}

export const HaikuContext = createContext<IHaikuContext | null>(null);

const emptySpecials: Special[] = [];

function useCollection(refresh: number) {
  const [collection, setCollection] = useState<Collection>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let loading = false;
    async function update() {
      if (loading || document.hidden) return;
      loading = true;
      try {
        const data = await loadCollection();
        if (!active) return;
        setCollection(data);
        setError(false);
      } catch {
        if (active) setError(true);
      } finally {
        loading = false;
      }
    }
    void update();
    const timer = window.setInterval(update, 60_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [refresh]);

  const epochs = useMemo(() => {
    const result: Record<string, IEpochInfo> = { current: { loaded: false } };
    if (collection) {
      for (const epoch of collection.epochs) {
        result[epoch.epoch] = {
          ...epoch,
          loaded: true,
          canMint:
            epoch.epoch === collection.current && epoch.volume < epoch.size,
          price: formatEther(epoch.priceString),
        };
      }
      result.current = result[collection.current] ?? { loaded: true };
    }
    return result;
  }, [collection]);

  return {
    epochs,
    specials: collection?.specials ?? emptySpecials,
    collectionError: error,
  };
}

export default function HaikuProvider({ children }: { children: ReactNode }) {
  const { address: account, chainId, isConnected } = useAccount();
  const onMainnet = isConnected && chainId === mainnet.id;
  const { data: client, isPending } = useConnectorClient({
    account,
    chainId: mainnet.id,
    query: { enabled: onMainnet },
  });
  const [refresh, setRefresh] = useState(0);
  const collection = useCollection(refresh);
  const [wallet, setWallet] =
    useState<Awaited<ReturnType<typeof readWallet>>>();
  const [failedAccount, setFailedAccount] = useState<string>();
  const walletProvider = useMemo(() => {
    if (
      !onMainnet ||
      !client ||
      client.account.address !== account ||
      client.chain.id !== mainnet.id
    )
      return;
    return new BrowserProvider(client.transport, "any");
  }, [onMainnet, client, account]);

  const ready =
    (collection.epochs.current.loaded || collection.collectionError) &&
    !(onMainnet && isPending);
  useEffect(() => {
    if (!account || !ready) return;
    let active = true;
    readWallet(account, collection.specials, walletProvider).then(
      (result) => {
        if (!active) return;
        setWallet(result);
        setFailedAccount(undefined);
      },
      () => {
        if (active) setFailedAccount(account);
      },
    );
    return () => {
      active = false;
    };
  }, [account, walletProvider, refresh, ready, collection.specials]);

  async function mint() {
    const { priceString, canMint } = collection.epochs.current;
    if (!walletProvider || !account || !canMint || !priceString) return;
    const id = toast.loading("Check your wallet to approve the mint.");
    let hash: string | null = null;
    try {
      const tx = await mintHaiku(walletProvider, account, priceString);
      hash = tx.hash;
      toast.update(id, {
        render: <ToastTransaction tx={hash} status="waiting" />,
      });
      await tx.wait();
      toast.update(id, {
        isLoading: false,
        autoClose: 5000,
        render: <ToastTransaction tx={hash} status="success" />,
      });
      setRefresh((value) => value + 1);
    } catch (error) {
      const message = isError(error, "ACTION_REJECTED")
        ? "You cancelled the transaction."
        : error instanceof Error
          ? error.message
          : "The mint failed.";
      toast.update(id, {
        icon: false,
        isLoading: false,
        autoClose: 5000,
        type: "error",
        render: (
          <ToastTransaction tx={hash} status="error" errorText={message} />
        ),
      });
    }
  }

  const current = account && wallet?.account === account ? wallet : undefined;
  return (
    <HaikuContext.Provider
      value={{
        ...collection,
        mint,
        canSign: Boolean(walletProvider),
        owned: current?.owned ?? [],
        walletLoading: !!account && !current && failedAccount !== account,
        walletError: !!account && failedAccount === account,
      }}
    >
      {children}
    </HaikuContext.Provider>
  );
}
