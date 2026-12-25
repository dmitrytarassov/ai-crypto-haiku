import React from "react";

import styles from "./OnlyMinted.module.scss";

const OnlyMinted: React.FC = () => {
  return (
    <p className={styles.text}>The haiku text will be available after mint.</p>
  );
};

export default OnlyMinted;
