import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import styles from "./Archive.module.scss";

import Icon from "@/components/Icons";
import { padded, type ArchiveFile } from "@/utils/archive";

export default function Pager({
  files,
  index,
}: {
  files: ArchiveFile[];
  index: number;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const previous = files[index - 1];
  const next = files[index + 1];

  useEffect(() => {
    function move(event: KeyboardEvent) {
      if (
        !["ArrowLeft", "ArrowRight", "Escape"].includes(event.key) ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        document.querySelector(
          'dialog[open], [role="dialog"], button[aria-expanded="true"]',
        )
      )
        return;
      const file =
        event.key === "ArrowLeft"
          ? previous
          : event.key === "ArrowRight"
            ? next
            : undefined;
      if (!file && event.key !== "Escape") return;
      event.preventDefault();
      void navigate(file ? "?file=" + file.name : pathname, { replace: true });
    }
    window.addEventListener("keydown", move);
    return () => window.removeEventListener("keydown", move);
  }, [previous, next, pathname, navigate]);

  return (
    <nav aria-label="Browse haiku" className={styles.pager}>
      <Link
        className={styles.previews}
        to={pathname}
        replace
        aria-label="Show previews"
        title="Show previews (Esc)"
      >
        <Icon name="grid" />
      </Link>
      <button
        type="button"
        aria-label="Previous haiku"
        disabled={!previous}
        onClick={() => navigate("?file=" + previous.name, { replace: true })}
      >
        <Icon name="previous" />
      </button>
      <span aria-live="polite">
        {padded(index + 1)} / {padded(files.length)}
      </span>
      <button
        type="button"
        aria-label="Next haiku"
        disabled={!next}
        onClick={() => navigate("?file=" + next.name, { replace: true })}
      >
        <Icon name="next" />
      </button>
    </nav>
  );
}
