import assert from "node:assert/strict";
import { test } from "node:test";

import { readCollection } from "../src/collection/readCollection.ts";
import { archiveFiles } from "../src/utils/archive.ts";
import {
  ipfsPath,
  imageSources,
  indexSpecialImages,
  fetchMetadata,
} from "../src/utils/ipfs.ts";
import { loadSpecials, ownedWorks } from "../src/utils/parser/specials.ts";

const cid = "QmcV3nVau4m2eQJke5Y11nJE2vMhhpBq7DKpeEu9Q8dpdn";
const image = "bafybeiby5tayg63hdsdtg2ytioug5kuuxess2yy443dkzexm7twu7jxkwa";
const uri = "ipfs://" + cid;
const refs = [
  { id: 2, epoch: 1, uri },
  { id: 4, epoch: 2, uri: uri + "/folder/new.json" },
];

function chain(volumes, tokens, specials) {
  return {
    currentEpoch: async () => BigInt(volumes.length),
    epochs: async (id) => ({
      volume: BigInt(volumes[id - 1]),
      size: 15n,
      price: 10000000000000001n,
      baseURL: cid,
    }),
    tokenIdToEpoch: async (id) => BigInt(tokens[id - 1] ?? 0),
    specials: async (id) => specials[id] ?? "",
    tokenURI: () => assert.fail("Unexpected tokenURI read"),
  };
}

test("A full epoch with no specials needs no scan", async () => {
  const rpc = chain([15], Array(15).fill(1), {});
  rpc.specials = () => assert.fail("Unexpected token scan");
  const result = await readCollection(rpc);
  assert.deepEqual(result.specials, []);
  assert.equal(result.epochs[0].volume, 15);
  assert.equal(result.epochs[0].priceString, "10000000000000001");
});

test("The contract assigns the epoch and token ID to each special", async () => {
  const rpc = chain([2, 1], [1, 1, 1, 2, 2], { 2: uri, 4: refs[1].uri });
  assert.deepEqual((await readCollection(rpc)).specials, refs);
  assert.deepEqual((await readCollection(chain([], [], {}))).specials, []);
  const only = chain([0], [1, 1, 1], { 1: uri, 2: uri, 3: uri });
  assert.deepEqual(
    (await readCollection(only)).specials.map((row) => row.id),
    [1, 2, 3],
  );
});

test("Special images use the local file first and keep both IPFS gateways", () => {
  const files = indexSpecialImages({
    ["./" + image + ".png"]: "./local.png",
    ["./" + cid + "/art/a b.gif"]: "./local.gif",
  });
  const imageUri = "ipfs://" + image;
  const remote = imageSources(imageUri);
  assert.equal(remote.length, 2);
  assert.deepEqual(imageSources(imageUri, files), ["./local.png", ...remote]);
  const nested = uri + "/art/a%20b.gif";
  assert.deepEqual(imageSources(nested, files), [
    "./local.gif",
    ...imageSources(nested),
  ]);
  for (const missing of [uri, uri + "/art/b.gif", imageUri + "/art.png"]) {
    assert.deepEqual(imageSources(missing, files), imageSources(missing));
  }
  assert.throws(() => imageSources(uri + "/%2E%2e/art.png", files));
});

test("IPFS paths keep GIF suffixes and support bare image CIDs", () => {
  assert.equal(ipfsPath(uri), cid);
  assert.equal(
    ipfsPath("https://gateway.example/ipfs/" + cid + "/art/a%20b.gif"),
    cid + "/art/a%20b.gif",
  );
  assert.ok(
    imageSources(uri + "/test.gif").every((src) => src.endsWith("/test.gif")),
  );
  assert.ok(imageSources("ipfs://" + image)[0].endsWith("/" + image));
  for (const bad of [
    null,
    1,
    "file:///test",
    "http://localhost",
    "https://example.org/a",
    "ipfs://x",
    uri + "/%2E%2e/test",
    uri + "/%2fother",
    uri + "/%00image",
    uri + "/" + "木".repeat(900),
    uri + "/x\\evil",
  ]) {
    assert.throws(() => ipfsPath(bad));
  }
});

test("The gateway fallback keeps the original GIF and ignores incorrect traits", async () => {
  const calls = [];
  const result = await loadSpecials(refs, (key) =>
    fetchMetadata(key, async (url) => {
      calls.push(url);
      if (url.endsWith("/new.json")) return new Response("bad json");
      if (url.includes("pinata")) return new Response("", { status: 503 });
      return Response.json({
        image: "ipfs://" + image + "/art.gif",
        description: "The light",
        story: "Are you fu▏",
        attributes: [
          { trait_type: "Epoch", value: 7 },
          { trait_type: "Type", value: "Normal" },
        ],
      });
    }),
  );
  assert.equal(calls.length, 4);
  assert.equal(result.length, 2);
  assert.equal(result[0].id, 2);
  assert.equal(result[0].epoch, 1);
  assert.equal(result[0].story, "Are you fu▏");
  assert.equal(result[0].image, "ipfs://" + image + "/art.gif");
  assert.deepEqual(result[0].attributes, [
    { trait_type: "Epoch", value: "1" },
    { trait_type: "Type", value: "Special" },
  ]);
  assert.equal(result[1].unavailable, true);
});

test("Two tokens can share a URI or a poem without hiding an ordinary work", async () => {
  const normal = { id: 2, epoch: 1, haiku: "Light" };
  const specials = await loadSpecials(
    [refs[0], { ...refs[0], id: 3 }],
    async () => ({ image: "ipfs://" + image, description: "Light" }),
  );
  const files = archiveFiles([normal, ...specials], { 1: { volume: 2 } });
  assert.deepEqual(
    files.map((file) => file.work),
    [normal, ...specials],
  );
  assert.equal(new Set(files.map((file) => file.name)).size, 3);
  assert.ok(files.every((file) => file.minted));
  const owned = await ownedWorks(
    [uri, "regular", uri],
    specials,
    () => normal,
    async () => true,
  );
  assert.deepEqual(
    owned.map((row) => row.id),
    [2, 2, 3],
  );
});

test("A shared URI resolves to the token that the wallet owns", async () => {
  const specials = await loadSpecials(
    [refs[0], { ...refs[0], id: 8 }, refs[1]],
    async () => ({ image: uri }),
  );
  const calls = [];
  const result = await ownedWorks(
    [uri, refs[1].uri],
    specials,
    () => undefined,
    async (id) => {
      calls.push(id);
      return id === 8;
    },
  );
  assert.deepEqual(
    result.map((item) => item.id),
    [8, 4],
  );
  assert.deepEqual(calls, [2, 8]);
});

test("Only a missing special can use the epoch file 0.json", async () => {
  const rpc = chain([2], [1, 1, 1, 1], { 4: uri });
  rpc.tokenURI = async (id) =>
    id === 2 ? uri + "/0.json" : uri + "/" + id + ".json";
  assert.deepEqual((await readCollection(rpc)).specials, [
    { id: 2, epoch: 1, uri: uri + "/0.json" },
    { id: 4, epoch: 1, uri },
  ]);
});

test("The scan finds an early special across several batches", async () => {
  const rpc = chain([14, 14], [...Array(15).fill(1), ...Array(14).fill(2)], {
    2: uri,
  });
  assert.deepEqual((await readCollection(rpc)).specials, [refs[0]]);
  rpc.tokenIdToEpoch = async () => 3n;
  await assert.rejects(readCollection(rpc), /Invalid token epoch/);
});

test("The gateways reject oversized metadata and external image URLs", async () => {
  let calls = 0;
  await assert.rejects(
    fetchMetadata(uri, async (_, options) => {
      assert.equal(options.redirect, "error");
      calls++;
      return Response.json(
        calls === 1
          ? { image: uri, story: "X".repeat(128 * 1024) }
          : { image: "https://example.com/image.gif" },
      );
    }),
    /could not load/,
  );
  assert.equal(calls, 2);
});

test("The cache preserves successful reads and retries failures and changed URIs", async () => {
  const calls = [];
  const read = async (key) => {
    calls.push(key);
    if (calls.length === 2) throw new Error("Gateway timeout");
    return { image: "ipfs://" + image, description: "Light" };
  };
  const first = await loadSpecials(refs, read);
  assert.ok(first[1].unavailable);
  const retry = await loadSpecials(refs, read, first);
  assert.equal(retry[0], first[0]);
  assert.equal(retry[1].image, "ipfs://" + image);
  const changed = uri + "/other.json";
  await loadSpecials([{ ...refs[0], uri: changed }, refs[1]], read, retry);
  assert.deepEqual(calls, [uri, refs[1].uri, refs[1].uri, changed]);
});

test("The archive keeps future work hidden and shows tokens with the same numeric ID", () => {
  const ordinary = [1, 2, 3].map((id) => ({
    id,
    epoch: 1,
    haiku: "poem " + id,
  }));
  const withSameId = { id: 2, epoch: 1, uri, haiku: "Minted work" };
  const files = archiveFiles([...ordinary, withSameId], { 1: { volume: 1 } });
  assert.deepEqual(
    files.map((file) => file.minted),
    [true, false, false, true],
  );
  assert.equal(new Set(files.map((file) => file.name)).size, 4);
});
