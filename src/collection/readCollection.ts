import type { SpecialRef } from "../utils/types";

interface CollectionReader {
  currentEpoch(): Promise<bigint>;
  epochs(
    id: number,
  ): Promise<{ size: bigint; volume: bigint; price: bigint; baseURL: string }>;
  tokenIdToEpoch(token: number): Promise<bigint>;
  specials(token: number): Promise<string>;
  tokenURI(token: number): Promise<string>;
}

function count(value: bigint) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0)
    throw new Error("Invalid contract count.");
  return n;
}

export async function readCollection(contract: CollectionReader) {
  const current = count(await contract.currentEpoch());
  const epochCids: string[] = []; // The contract numbers epochs from one.
  const epochs = await Promise.all(
    Array.from({ length: current }, async (_, index) => {
      const epoch = index + 1;
      const { size, volume, price, baseURL } = await contract.epochs(epoch);
      epochCids[epoch] = baseURL;
      return {
        epoch,
        size: count(size),
        volume: count(volume),
        priceString: String(price),
      };
    }),
  );
  if (!current) return { current, epochs, specials: [] };

  // Only ordinary mints increase volume. All mints use consecutive token IDs.
  const ordinary = epochs.reduce((sum, epoch) => sum + epoch.volume, 0);
  const known = new Map<number, number>();
  async function epochOf(id: number) {
    if (!known.has(id)) {
      if (!Number.isSafeInteger(id)) throw new Error("Invalid token ID.");
      const epoch = count(await contract.tokenIdToEpoch(id));
      if (epoch > current) throw new Error("Invalid token epoch.");
      known.set(id, epoch);
    }
    return known.get(id)!;
  }

  // The first unused ID returns zero. The contract has no totalSupply method.
  let last = ordinary;
  let next = last + 1;
  while (await epochOf(next)) {
    last = next;
    next = ordinary + 2 * (last - ordinary);
  }
  while (next - last > 1) {
    const mid = last + Math.floor((next - last) / 2);
    if (await epochOf(mid)) last = mid;
    else next = mid;
  }

  const expected = last - ordinary;
  const found = new Map<number, SpecialRef>();
  async function scan(fallback: boolean) {
    for (let end = last; end > 0 && found.size < expected;) {
      const length = Math.min(end, end === last ? expected : 10, 10);
      await Promise.all(
        Array.from({ length }, async (_, offset) => {
          const id = end - offset;
          if (found.has(id)) return;
          const uri = fallback
            ? await contract.tokenURI(id)
            : await contract.specials(id);
          if (!uri || (fallback && !uri.endsWith("/0.json"))) return;
          const epoch = await epochOf(id);
          if (!epoch) throw new Error("The special has no epoch.");
          if (
            fallback &&
            (!epochCids[epoch] ||
              uri !== "ipfs://" + epochCids[epoch] + "/0.json")
          )
            return;
          found.set(id, { id, epoch, uri });
        }),
      );
      end -= length;
    }
  }

  await scan(false);
  // For an empty special URI the contract uses the epoch file 0.json.
  if (found.size < expected && epochCids.some(Boolean)) await scan(true);
  return {
    current,
    epochs,
    specials: [...found.values()].sort((a, b) => a.id - b.id),
  };
}
