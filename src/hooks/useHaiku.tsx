import { useContext } from "react";

import { HaikuContext } from "@/providers/Haiku.provider";

export const useHaiku = () => {
  const context = useContext(HaikuContext);

  if (!context) {
    throw new Error("The haiku provider is missing.");
  }

  return context;
};
