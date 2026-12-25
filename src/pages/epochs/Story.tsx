import { useState } from "react";

import styles from "./Story.module.scss";

import Dialog from "@/components/Dialog/Dialog";
import HaikuImage from "@/components/HaikuCard/HaikuImage";
import { epochs } from "@/data/epochs";
import type { ArchiveFile } from "@/utils/archive";
import { contractAddress } from "@/utils/constants";
import { blurHaikuImage, blurHaikuText } from "@/utils/haiku";

type Close = { onClose: () => void };

export function EpochStory({ epoch, onClose }: Close & { epoch: number }) {
  const data = epochs[epoch];
  return (
    <Dialog title={data.title} onClose={onClose}>
      <article className={styles.story}>
        <h2>{data.title}</h2>
        <HaikuImage
          src={data.image}
          alt={data.title}
          className={styles.illustration}
          defaultImage="/default-epoch.jpg"
        />
        <p>{data.story.replace(/<\/?span[^>]*>/g, "")}</p>
      </article>
    </Dialog>
  );
}

export function WorkStory({ file, onClose }: Close & { file: ArchiveFile }) {
  const { work, name, minted, hash } = file;
  const [copy, setCopy] = useState("copy address");
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(contractAddress);
      setCopy("copied");
    } catch {
      setCopy("select and copy the address");
    }
  }

  return (
    <Dialog title={name} onClose={onClose}>
      <article className={styles.story}>
        <h2>{name}</h2>
        <HaikuImage
          src={
            minted
              ? work.image || "/default.jpg"
              : blurHaikuImage(work.epoch, work.id)
          }
          alt=""
          className={styles.illustration}
        />
        {!work.unavailable && (
          <p className={styles.haiku}>
            {minted ? work.haiku : blurHaikuText(work.haiku)}
          </p>
        )}
        <p>{work.story}</p>
        <dl>
          {work.attributes.map(({ trait_type, value }) => (
            <div key={trait_type}>
              <dt>{trait_type}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          {minted && (
            <div>
              <dt>{work.uri ? "token" : "edition"}</dt>
              <dd>#{work.id}</dd>
            </div>
          )}
          <div>
            <dt>hash</dt>
            <dd>{hash}</dd>
          </div>
          {minted && (
            <div>
              <dt>contract</dt>
              <dd>
                {contractAddress}
                <br />
                <button type="button" onClick={copyAddress} aria-live="polite">
                  {copy}
                </button>
              </dd>
            </div>
          )}
        </dl>
      </article>
    </Dialog>
  );
}
