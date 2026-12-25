const gateways = [
  "https://gateway.pinata.cloud/ipfs/",
  "https://ipfs.filebase.io/ipfs/",
];
const cidPattern =
  /^(?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,200}|z[1-9A-HJ-NP-Za-km-z]{20,200})$/;
const maxBytes = 128 * 1024;

export function ipfsPath(input: unknown): string {
  const invalid = new Error("Invalid IPFS path.");
  if (typeof input !== "string" || input.length > 4096) throw invalid;
  const match = /^(?:ipfs:\/\/|https:\/\/[^/\\?#\s]+\/ipfs\/)([^?#]+)/i.exec(
    input,
  );
  if (!match) throw invalid;
  const [cid, ...segments] = match[1].split("/");
  if (!cidPattern.test(cid)) throw invalid;
  const path = segments.map((segment) => {
    const name = decodeURIComponent(segment);
    if (
      !name ||
      name === "." ||
      name === ".." ||
      name.includes("/") ||
      name.includes("\\") ||
      /\p{Cc}/u.test(name)
    ) {
      throw invalid;
    }
    return encodeURIComponent(name);
  });
  const result = [cid, ...path].join("/");
  if (result.length + "ipfs://".length > 4096) throw invalid;
  return result;
}

export function indexSpecialImages(files: Record<string, string>) {
  const images = new Map<string, string>();
  for (const [file, url] of Object.entries(files)) {
    const path = file.replace(/^\.\//, "");
    // A standalone image uses CID.ext. A directory CID needs the full path.
    const key = path.includes("/")
      ? path.split("/").map(encodeURIComponent).join("/")
      : path.slice(0, path.lastIndexOf("."));
    images.set(key, url);
  }
  return images;
}

export function imageSources(uri: string, local?: ReadonlyMap<string, string>) {
  const path = ipfsPath(uri);
  const urls = gateways.map((gateway) => gateway + path);
  const image = local?.get(path);
  return image ? [image, ...urls] : urls;
}

async function readJson(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("The gateway returned no data.");
  try {
    if (!response.ok) throw new Error("The gateway did not return metadata.");
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let text = "";
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      size += value.byteLength;
      if (size > maxBytes) throw new Error("The metadata exceeds 128 KiB.");
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export async function fetchMetadata(
  uri: string,
  request: typeof fetch = fetch,
) {
  // A token can only select a path on one of the configured gateways.
  for (const url of imageSources(uri)) {
    try {
      const response = await request(url, {
        redirect: "error",
        signal: AbortSignal.timeout(4500),
      });
      const data = await readJson(response);
      const image = "ipfs://" + ipfsPath(data?.image);
      return { ...data, image };
    } catch {
      // Try the next gateway if this gateway cannot serve the item.
    }
  }
  throw new Error("The gateways could not load the metadata.");
}
