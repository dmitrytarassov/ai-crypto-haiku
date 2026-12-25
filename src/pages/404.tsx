import { Link } from "react-router";

import globalStyles from "@/styles/Global.module.scss";

function NotFound() {
  return (
    <>
      <title>Crypto Haiku - Page not found</title>
      <meta name="description" content="This page does not exist." />
      <div className={globalStyles.container}>
        <div className={globalStyles.block}>
          <h1 className={globalStyles.heading}>404</h1>
        </div>
        <div className={globalStyles.block}>
          <p>Silent whispers fade,</p>
          <p>Lost realms in the abyss,</p>
          <p>Page not found, displayed.</p>
        </div>
        <div className={globalStyles.block}>
          <p>
            <Link to="/" className="link">
              Go home, stranger. Go home.
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default NotFound;
