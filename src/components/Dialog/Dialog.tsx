import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import styles from "./Dialog.module.scss";

interface DialogProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export default function Dialog({ title, children, onClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      aria-label={title}
      className={styles.dialog}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.content}>
        <button
          type="button"
          className={styles.close}
          aria-label="Close"
          onClick={onClose}
        >
          ×
        </button>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}
