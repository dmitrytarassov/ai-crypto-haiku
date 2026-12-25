import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { useAccount } from "wagmi";

import styles from "./Archive.module.scss";
import FileTree from "./FileTree";
import Pager from "./Pager";
import { EpochStory } from "./Story";
import { PreviewGrid, Work } from "./Work";

import NotFound from "../404";

import ConnectButton from "@/components/ConnectButton/ConnectButton";
import { epochs } from "@/data/epochs";
import { useHaiku } from "@/hooks/useHaiku";
import globalStyles from "@/styles/Global.module.scss";
import { archiveFiles, epochLabel, filesInFolder } from "@/utils/archive";
import { getEpochHaiku } from "@/utils/haiku";

function PersonalStatus() {
  const { isConnected, isReconnecting } = useAccount();
  const { walletLoading, walletError, owned } = useHaiku();
  if (isReconnecting) return <p role="status">Reconnecting to your wallet…</p>;
  if (!isConnected)
    return (
      <div className={styles.empty}>
        <p>
          Digital realms converge,
          <br />
          Cryptic keys unlock new worlds,
          <br />
          Wallet is not connected.
        </p>
        <ConnectButton />
      </div>
    );
  if (walletLoading) return <p role="status">Loading your haiku…</p>;
  if (walletError || owned.length)
    return <p role="status">The site could not load your haiku.</p>;
  return (
    <div className={styles.empty}>
      <p>
        Empty wallet cries,
        <br />
        No crypto haiku to call his own,
        <br />
        Poor man dreams of crypto art.
      </p>
      <Link to="/epochs" className="link">
        explore memories →
      </Link>
    </div>
  );
}

export default function Archive({ section }: { section?: "specials" | "my" }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { epochs: live, specials, owned, collectionError } = useHaiku();
  const epoch = id === undefined ? live.current.epoch || 1 : Number(id);
  const [storyOpen, setStoryOpen] = useState(false);

  const folders = useMemo(() => {
    const numbers = [...Object.keys(epochs), ...Object.keys(live)].map(Number);
    return [...new Set(numbers)]
      .filter((n) => live[n] || epochs[n]?.active)
      .sort((a, b) => a - b);
  }, [live]);
  const all = useMemo(
    () => archiveFiles([...folders.flatMap(getEpochHaiku), ...specials], live),
    [folders, live, specials],
  );

  if (id && (!Number.isSafeInteger(epoch) || epoch < 1 || String(epoch) !== id))
    return <NotFound />;

  const folder = section ?? epoch;
  const personal = folder === "my";
  const label = personal ? "my haiku" : (section ?? epochLabel(epoch));
  const files = filesInFolder(all, folder, owned);
  const filename = params.get("file");
  const index = files.findIndex(({ name }) => name === filename);
  const file = files[index];
  const empty = collectionError
    ? "The site could not load the collection."
    : !live.current.loaded
      ? "Loading haiku…"
      : !section && !folders.includes(epoch)
        ? "This epoch has not started."
        : "This folder is empty.";

  return (
    <div className={styles.archive}>
      <title>{(file?.name ?? label) + " · Crypto Haiku"}</title>
      <div className={styles.workspace} data-reading={!!file}>
        <FileTree
          key={folder}
          files={files}
          selected={file}
          folders={[...folders, "specials", "my"]}
          active={folder}
        />
        <section className={styles.page} aria-label={label}>
          {file ? (
            <Work key={file.name} file={file} />
          ) : files.length ? (
            <PreviewGrid files={files} folder={folder} />
          ) : personal ? (
            <PersonalStatus />
          ) : (
            <p role="status">{empty}</p>
          )}
          {personal && files.length > 0 && owned.length > files.length && (
            <p className={styles.notice} role="status">
              The site could not load some works.
            </p>
          )}
          {!personal && collectionError && files.length > 0 && (
            <p className={styles.notice} role="status">
              The archive will retry the network connection.
            </p>
          )}
        </section>
      </div>
      <footer className={globalStyles.footer}>
        {!section && epochs[epoch] ? (
          <button
            type="button"
            onClick={() => setStoryOpen(true)}
            title="Read the epoch story"
          >
            {label}
          </button>
        ) : (
          <span>{label}</span>
        )}
        {file ? (
          <Pager files={files} index={index} />
        ) : (
          <span>
            {files.length} {files.length === 1 ? "file" : "files"}
          </span>
        )}
      </footer>
      {!section && storyOpen && (
        <EpochStory epoch={epoch} onClose={() => setStoryOpen(false)} />
      )}
    </div>
  );
}
