import { useState } from "react";
import { Link } from "react-router";

import styles from "./Archive.module.scss";
import { WorkStory } from "./Story";

import HaikuImage from "@/components/HaikuCard/HaikuImage";
import Icon from "@/components/Icons";
import OnlyMinted from "@/components/OnlyMinted/OnlyMinted";
import { useHaiku } from "@/hooks/useHaiku";
import { fileUrl, type ArchiveFile, type ArchiveFolder } from "@/utils/archive";
import { blurHaikuImage, blurHaikuText } from "@/utils/haiku";

function artwork({ work, minted }: ArchiveFile) {
  return minted
    ? work.image || "/default.jpg"
    : blurHaikuImage(work.epoch, work.id);
}

export function PreviewGrid({
  files,
  folder,
}: {
  files: ArchiveFile[];
  folder: ArchiveFolder;
}) {
  return (
    <div className={styles.grid}>
      {files.map((file) => (
        <Link key={file.name} to={fileUrl(file, folder)} title={file.name}>
          <HaikuImage
            className={styles.thumbnail}
            src={artwork(file)}
            alt={file.minted && !file.work.unavailable ? file.work.haiku : ""}
            lazy
          />
          <span>{file.name}</span>
        </Link>
      ))}
    </div>
  );
}

export function Work({ file }: { file: ArchiveFile }) {
  const { work, minted, name, hash } = file;
  const [reading, setReading] = useState(false);
  const { epochs } = useHaiku();
  const author = work.attributes.find(
    (entry) => entry.trait_type.toLowerCase() === "author",
  );
  const poem = minted ? work.haiku : blurHaikuText(work.haiku);
  const longest = poem
    .split("\n")
    .reduce((n, line) => Math.max(n, line.length), 28);
  const isNext =
    !minted &&
    epochs[work.epoch]?.canMint &&
    (epochs[work.epoch].volume ?? 0) + 1 === work.id;

  return (
    <article className={styles.work} aria-label={name}>
      <button
        type="button"
        className={styles.art}
        onClick={() => setReading(true)}
        aria-label="View artwork and story"
      >
        <HaikuImage
          className={styles.image}
          src={artwork(file)}
          alt={work.unavailable ? "" : poem}
        />
      </button>
      <div className={styles.description}>
        <h1 className={styles.filename} title={hash}>
          {name}
        </h1>
        {work.unavailable ? (
          <p role="status">{work.story}</p>
        ) : (
          <>
            <p
              className={styles.poem}
              style={{ fontSize: `clamp(.92rem, ${160 / longest}cqw, 2.4rem)` }}
            >
              {poem}
            </p>
            {author && <p className={styles.byline}>{author.value}</p>}
            {!minted && <OnlyMinted />}
            <div className={styles.actions}>
              <button type="button" onClick={() => setReading(true)}>
                read story <Icon name="next" />
              </button>
              {isNext && (
                <Link to="/mint">
                  mint <Icon name="next" />
                </Link>
              )}
            </div>
          </>
        )}
      </div>
      {reading && <WorkStory file={file} onClose={() => setReading(false)} />}
    </article>
  );
}
