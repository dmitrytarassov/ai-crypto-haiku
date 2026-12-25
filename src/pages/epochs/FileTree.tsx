import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";

import styles from "./FileTree.module.scss";

import Icon from "@/components/Icons";
import {
  fileUrl,
  folderPath,
  padded,
  type ArchiveFile,
  type ArchiveFolder,
} from "@/utils/archive";

interface Props {
  folders: ArchiveFolder[];
  active: ArchiveFolder;
  selected?: ArchiveFile;
  files: ArchiveFile[];
}

function folderLabel(folder: ArchiveFolder) {
  if (typeof folder === "number") return "epoch_" + padded(folder) + "/";
  return folder === "my" ? "my_haiku/" : "specials/";
}

export default function FileTree({ folders, active, files, selected }: Props) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = list.current;
    const current = parent?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!current || !parent) return;
    if (
      current.offsetTop < parent.scrollTop ||
      current.offsetTop + current.offsetHeight >
        parent.scrollTop + parent.clientHeight
    ) {
      parent.scrollTop =
        current.offsetTop - (parent.clientHeight - current.offsetHeight) / 2;
    }
  }, [selected, open]);

  const label = folderLabel(active);
  return (
    <aside className={styles.sidebar}>
      <div className={styles.mobileBar}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="archive-tree"
          onClick={() => setOpen(!open)}
        >
          <Icon name="folder" />
          {label}
          <Icon name={open ? "down" : "right"} />
        </button>
        {selected && (
          <Link to={pathname} replace onClick={() => setOpen(false)}>
            <Icon name="grid" /> previews
          </Link>
        )}
      </div>
      <nav
        className={styles.tree}
        id="archive-tree"
        data-open={open}
        aria-label="Haiku files"
      >
        {folders.map((folder) => (
          <Link
            key={folder}
            to={folderPath(folder)}
            className={styles.folder}
            onClick={() => setOpen(false)}
            aria-current={folder === active ? "location" : undefined}
          >
            <Icon name="folder" />
            <Icon name={folder === active ? "down" : "right"} />
            {folderLabel(folder)}
          </Link>
        ))}
        {files.length > 0 && (
          <div
            ref={list}
            className={styles.files}
            role="group"
            aria-label={label}
          >
            {files.map((file) => (
              <Link
                key={file.name}
                to={selected === file ? pathname : fileUrl(file, active)}
                replace={!!selected}
                aria-current={selected === file ? "page" : undefined}
                onClick={() => setOpen(false)}
                title={file.hash}
              >
                <Icon name="file" />
                <span>{file.name}</span>
              </Link>
            ))}
          </div>
        )}
      </nav>
    </aside>
  );
}
