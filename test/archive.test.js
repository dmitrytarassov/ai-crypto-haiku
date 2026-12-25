import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import {
  archiveFiles,
  epochLabel,
  filesInFolder,
  fileUrl,
  workKey,
} from "../src/utils/archive.ts";

const firstEpoch = Array.from({ length: 15 }, (_, index) => {
  const id = index + 1;
  const path = "src/data/epochs/1/metadata/" + id + ".json";
  const { description } = JSON.parse(readFileSync(path, "utf8"));
  return { epoch: 1, id, haiku: description };
});

test("The archive shows the completed first epoch while RPC loads", () => {
  const files = archiveFiles(firstEpoch, {});
  assert.equal(epochLabel(1), "epoch 01 / chaos");
  assert.equal(files.length, 15);
  assert.equal(new Set(files.map((file) => file.name)).size, 15);
  assert.ok(files.every((file) => file.minted));
  assert.equal(files[0].name, "cbaab1f9");
  for (const file of files) {
    assert.match(file.name, /^[0-9a-f]{8}$/);
    assert.ok(file.hash.startsWith("0x" + file.name));
    assert.equal(fileUrl(file, 1), "/epochs/1?file=" + file.name);
    assert.equal(fileUrl(file, "my"), "/my?file=" + file.name);
  }
  assert.equal(archiveFiles([firstEpoch[7]], {})[0].name, files[7].name);
});

test("Equal poems in two editions keep separate links in the archive and wallet", () => {
  const first = firstEpoch[0];
  const duplicate = { ...first, uri: "ipfs://duplicate" };
  const files = archiveFiles([first, duplicate], {});
  assert.equal(files[0].hash, files[1].hash);
  assert.notEqual(workKey(first), workKey(duplicate));
  assert.match(files[1].name, /^cbaab1f9-[0-9a-f]{6}$/);
  assert.notEqual(fileUrl(files[0], "my"), fileUrl(files[1], "my"));
  assert.deepEqual(filesInFolder(files, "my", [duplicate]), [files[1]]);
});

test("The specials folder collects special editions across epochs", () => {
  const ordinary = firstEpoch[0];
  const later = { id: 1, epoch: 2, haiku: "Second epoch" };
  const first = { id: 1, epoch: 1, uri: "ipfs://art", haiku: "Light" };
  const second = { id: 2, epoch: 2, uri: "ipfs://pending", unavailable: true };
  const files = archiveFiles([ordinary, later, first, second], {});
  assert.deepEqual(filesInFolder(files, 1, []), [files[0]]);
  assert.deepEqual(filesInFolder(files, 2, []), [files[1]]);
  assert.deepEqual(filesInFolder(files, "specials", []), files.slice(2));
  assert.deepEqual(filesInFolder(files.slice(0, 2), "specials", []), []);
  assert.equal(
    fileUrl(files[2], "specials"),
    "/specials?file=" + files[2].name,
  );
});

test("The wallet shows owned works from both folders with the same filenames", () => {
  const first = firstEpoch[0];
  const special = { ...first, uri: "ipfs://special" };
  const files = archiveFiles([first, firstEpoch[1], special], {});
  assert.deepEqual(filesInFolder(files, "my", []), []);
  const mine = filesInFolder(files, "my", [special, undefined, first]);
  assert.deepEqual(mine, [files[0], files[2]]);
  assert.equal(fileUrl(mine[1], "my"), "/my?file=" + files[2].name);
});

test("Only the first epoch has a confirmed offline volume", () => {
  const future = { ...firstEpoch[0], epoch: 2 };
  assert.equal(archiveFiles([future], {})[0].minted, false);
  assert.equal(archiveFiles([future], { 2: { volume: 1 } })[0].minted, true);
  assert.equal(archiveFiles(firstEpoch, { 1: { volume: 0 } })[0].minted, false);
});
