import type { HaikuAttributes, HaikuInfo, Special, SpecialRef } from "../types";

type Metadata = {
  image: string;
  description?: unknown;
  story?: unknown;
  attributes?: unknown;
};

function attributes(epoch: number, extra: unknown): HaikuAttributes[] {
  const traits = new Map([
    ["Epoch", String(epoch)],
    ["Type", "Special"],
  ]);
  if (Array.isArray(extra)) {
    for (const attr of extra) {
      const key = attr?.trait_type;
      if (typeof key !== "string" || !key || traits.has(key)) continue;
      if (["string", "number", "boolean"].includes(typeof attr.value)) {
        traits.set(key, String(attr.value));
      }
    }
  }
  return Array.from(traits, ([trait_type, value]) => ({ trait_type, value }));
}

export async function loadSpecials(
  refs: SpecialRef[],
  read: (uri: string) => Promise<Metadata>,
  previous: Special[] = [],
): Promise<Special[]> {
  // A CID identifies immutable content. Retry only the files that failed.
  const cached = new Map(
    previous.filter((item) => !item.unavailable).map((item) => [item.id, item]),
  );
  const files = new Map<string, Promise<Metadata>>();
  async function load(ref: SpecialRef): Promise<Special> {
    const saved = cached.get(ref.id);
    if (saved?.uri === ref.uri && saved.epoch === ref.epoch) return saved;
    try {
      const file = files.get(ref.uri) ?? read(ref.uri);
      files.set(ref.uri, file);
      const data = await file;
      return {
        ...ref,
        attributes: attributes(ref.epoch, data.attributes),
        image: data.image,
        haiku: typeof data.description === "string" ? data.description : "",
        story: typeof data.story === "string" ? data.story : "",
      };
    } catch {
      return {
        ...ref,
        attributes: attributes(ref.epoch, []),
        image: "",
        haiku: "Special #" + ref.id,
        story:
          "The IPFS gateways could not load this work. Please try again later.",
        unavailable: true,
      };
    }
  }
  const items: Special[] = [];
  for (let i = 0; i < refs.length; i += 4) {
    items.push(...(await Promise.all(refs.slice(i, i + 4).map(load))));
  }
  return items;
}

export async function ownedWorks(
  urls: string[],
  specials: Special[],
  regular: (url: string) => HaikuInfo | undefined,
  owns: (id: number) => Promise<boolean>,
) {
  const matches = new Map<string, Special[]>();
  for (const item of specials) {
    const group = matches.get(item.uri) ?? [];
    group.push(item);
    matches.set(item.uri, group);
  }
  // The wallet method returns URIs. Only shared URIs need ownerOf calls.
  for (const uri of new Set(urls)) {
    const group = matches.get(uri);
    if (!group || group.length === 1) continue;
    const owned = await Promise.all(group.map((item) => owns(item.id)));
    matches.set(
      uri,
      group.filter((_, index) => owned[index]),
    );
  }
  return urls.map((url) => matches.get(url)?.shift() ?? regular(url));
}
