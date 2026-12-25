import { id as hashText } from "ethers";

import type { HaikuInfo } from "./types";

import { epochs } from "../data/epochs.ts";

export function padded(value: number) {
  return String(value).padStart(2, "0");
}

export function epochLabel(epoch: number) {
  const title = epochs[epoch]?.title
    .split(". ")
    .slice(1)
    .join(". ")
    .toLowerCase();
  return "epoch " + padded(epoch) + (title ? " / " + title : "");
}

export function workKey(work: HaikuInfo) {
  return work.uri ? `token/${work.id}` : `epoch/${work.epoch}/${work.id}`;
}

export interface ArchiveFile {
  name: string;
  hash: string;
  work: HaikuInfo;
  minted: boolean;
}

export type ArchiveFolder = number | "specials" | "my";

export function folderPath(folder: ArchiveFolder) {
  return typeof folder === "number" ? "/epochs/" + folder : "/" + folder;
}

export function fileUrl(file: ArchiveFile, folder: ArchiveFolder) {
  return folderPath(folder) + "?file=" + file.name;
}

export function filesInFolder(
  files: ArchiveFile[],
  folder: ArchiveFolder,
  owned: (HaikuInfo | undefined)[],
) {
  if (folder !== "my") {
    return files.filter(
      ({ work }) => (work.uri ? "specials" : work.epoch) === folder,
    );
  }
  const keys = new Set(owned.flatMap((work) => (work ? [workKey(work)] : [])));
  return files.filter(({ work }) => keys.has(workKey(work)));
}

// Name each file before filtering by folder. Two tokens can share the same poem.
export function archiveFiles(
  works: HaikuInfo[],
  volumes: Record<string, { volume?: number }>,
): ArchiveFile[] {
  const names = new Set<string>();
  return works.map((work) => {
    const source =
      work.unavailable || !work.haiku ? work.uri || workKey(work) : work.haiku;
    const hash = hashText(source);
    const prefix = hash.slice(2, 10);
    let name = prefix;
    for (let attempt = 0; names.has(name); attempt++) {
      const suffix = hashText(workKey(work) + "/" + attempt).slice(2, 8);
      name = prefix + "-" + suffix;
    }
    names.add(name);
    const volume =
      volumes[work.epoch]?.volume ?? epochs[work.epoch]?.minted ?? 0;
    return { name, hash, work, minted: !!work.uri || work.id <= volume };
  });
}
