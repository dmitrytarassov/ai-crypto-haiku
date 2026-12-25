import { Link } from "react-router";

import styles from "./Mint.module.scss";

import HaikuImage from "@/components/HaikuCard/HaikuImage";
import MintButton from "@/components/MintButton/MintButton";
import OnlyMinted from "@/components/OnlyMinted/OnlyMinted";
import { useHaiku } from "@/hooks/useHaiku";
import globalStyles from "@/styles/Global.module.scss";
import { blurHaikuImage, blurHaikuText, getEpochHaiku } from "@/utils/haiku";

export default function Mint() {
  const { epochs, collectionError } = useHaiku();
  const current = epochs.current;
  const item =
    current.epoch && current.canMint
      ? getEpochHaiku(current.epoch).find(
          (work) => work.id === (current.volume ?? 0) + 1,
        )
      : undefined;

  return (
    <div className={globalStyles.container}>
      <title>Mint Haiku</title>
      <h1 className={globalStyles.heading}>mint</h1>
      {!current.loaded ? (
        <p role="status">
          {collectionError
            ? "The site could not load the current epoch."
            : "Loading the current epoch…"}
        </p>
      ) : item ? (
        <div className={styles.mint}>
          <div>
            <HaikuImage
              className={styles.artwork}
              src={blurHaikuImage(item.epoch, item.id)}
              alt="Upcoming haiku"
            />
            <MintButton />
          </div>
          <div>
            <p className={styles.poem}>{blurHaikuText(item.haiku)}</p>
            <OnlyMinted />
            <p className={styles.story}>{item.story}</p>
            <p>
              {item.attributes
                .map(({ trait_type, value }) => trait_type + " " + value)
                .join(" · ")}
            </p>
          </div>
        </div>
      ) : (
        <p className={styles.poem}>
          Digital wind blows,
          <br />
          Artificial thoughts fly,
          <br />
          Impossible to catch.
        </p>
      )}
      <Link to="/epochs" className="link">
        explore memories →
      </Link>
    </div>
  );
}
