import React from "react";

import styles from "./ToastTransaction.module.scss";

import { abbreviateAddress } from "@/utils/abbreviateAddress";
import { explorerUrl } from "@/utils/constants";

export enum transactionStatus {
  waiting = "Waiting. ",
  success = "Success. ",
  error = "Error. ",
}

interface ToastTransactionProps {
  tx: string | null;
  status: keyof typeof transactionStatus;
  errorText?: string;
}

const ToastTransaction: React.FC<ToastTransactionProps> = ({
  tx,
  status,
  errorText,
}) => {
  return (
    <>
      {transactionStatus[status]}
      {tx && (
        <a
          className="haiku"
          href={`${explorerUrl}/tx/${tx}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {abbreviateAddress(tx)}
        </a>
      )}
      {errorText && <div className={styles.errorText}>Reason: {errorText}</div>}
    </>
  );
};

export default ToastTransaction;
