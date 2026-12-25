import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useMatch } from "react-router";

import styles from "./TopMenu.module.scss";

import crane from "@/assets/crane.svg";
import ConnectButton from "@/components/ConnectButton/ConnectButton";
import Icon from "@/components/Icons";
import { useHaiku } from "@/hooks/useHaiku";

export default function TopMenu() {
  const { epochs } = useHaiku();
  const epochPage = useMatch("/epochs/:id?");
  const specialsPage = useMatch("/specials");
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.logo}>
        <img src={crane} alt="" width="44" height="36" />
        crypto haiku
      </Link>
      <nav className={styles.links} aria-label="Main">
        <Link
          to="/epochs"
          aria-current={epochPage || specialsPage ? "location" : undefined}
          onClick={() => setOpen(false)}
        >
          archive
        </Link>
        <div ref={menu} className={styles.menu}>
          <button
            ref={toggle}
            type="button"
            className={styles.toggle}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-controls="site-menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
          <div id="site-menu" className={styles.actions} data-open={open}>
            <NavLink to="/about">about</NavLink>
            <NavLink className={styles.personal} to="/my">
              my haiku
            </NavLink>
            {epochs.current.canMint && <NavLink to="/mint">mint</NavLink>}
            <ConnectButton />
          </div>
        </div>
      </nav>
    </header>
  );
}
