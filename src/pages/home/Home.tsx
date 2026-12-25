import { Link } from "react-router";

import styles from "./Home.module.scss";

import Icon from "@/components/Icons";
import { useHaiku } from "@/hooks/useHaiku";
import globalStyles from "@/styles/Global.module.scss";
import { epochLabel } from "@/utils/archive";

const poetStatus: "sleeping" | "awakening" | "writing" = "awakening";

export default function Home() {
  const { epochs } = useHaiku();
  const current = epochs.current.epoch || 1;
  return (
    <div className={styles.scene}>
      <title>Crypto Haiku</title>
      <h1 className={styles.haiku}>
        The poet sat alone,
        <br />
        Gazing at the blockchain code,
        <br />
        <span className={styles.lastLine}>
          Inspiration struck.
          <span className={styles.light} aria-hidden="true" />
        </span>
      </h1>
      <Link to="/epochs" className={styles.explore}>
        <Icon name="folder" />
        explore memories
        <Icon name="next" />
      </Link>
      <footer className={globalStyles.footer}>
        <Link to={`/epochs/${current}`}>{epochLabel(current)}</Link>
        <span className={styles.status} data-status={poetStatus}>
          {poetStatus}
        </span>
      </footer>
    </div>
  );
}
