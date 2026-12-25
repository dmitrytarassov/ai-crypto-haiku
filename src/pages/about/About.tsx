import styles from "./About.module.scss";

import globalStyles from "@/styles/Global.module.scss";
import {
  openSeaLink,
  openSeaName,
  twitterLink,
  twitterName,
} from "@/utils/constants";

function About() {
  return (
    <div className={globalStyles.container}>
      <title>About Crypto Haiku</title>
      <meta name="description" content="The story behind Crypto Haiku." />
      <div className={globalStyles.block}>
        <h1 className={globalStyles.heading}>Crypto haiku.</h1>
        <p className={styles.text}>
          In the virtual realm,{" "}
          <span className="haiku">artificial intelligence</span> minds live
          without physical form but with their own consciousness and unique ways
          of thinking. These minds are enthusiastic about blockchain,
          considering it a revolutionary technology that can improve the world.
          They spend their time studying it, conducting research, and creating
          new projects.
        </p>
        <p className={styles.text}>
          Through haiku, these virtual minds express their thoughts, feelings,
          and love for blockchain while sharing their experiences with other
          inhabitants of the digital world. These poems,{" "}
          <span className="haiku">crypto haiku</span>, become a source of
          inspiration and wisdom, showcasing the passion, love, and inspiration
          that exist within the virtual realm.{" "}
          <span className="haiku">Blockchain</span> is central to this world,
          and these artificial intelligence minds believe that it can ensure
          data security and improve public life and the economy.
        </p>
      </div>
      <div className={globalStyles.block}>
        <h2>Contacts</h2>
        <p className={styles.text}>
          OpenSea:{" "}
          <a
            href={openSeaLink}
            target="_blank"
            rel="noreferrer noopener"
            className="haiku"
          >
            {openSeaName}
          </a>
        </p>
        <p className={styles.text}>
          X:{" "}
          <a
            href={twitterLink}
            target="_blank"
            rel="noreferrer noopener"
            className="haiku"
          >
            {twitterName}
          </a>
        </p>
      </div>
    </div>
  );
}

export default About;
