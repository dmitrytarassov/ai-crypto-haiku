import assert from "node:assert/strict";
import { globSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";

const html = readFileSync("dist/index.html", "utf8");
const missing = readFileSync("dist/404.html", "utf8");
const assets = readdirSync("dist/assets");
const scripts = assets.filter((name) => name.endsWith(".js"));
assert.ok(scripts.length > 0);
for (const name of scripts) {
  const script = readFileSync(join("dist/assets", name), "utf8");
  assert.doesNotMatch(
    script,
    /\/api\/collection|\/_next\/|NEXT_PUBLIC_|WALLETCONNECT_PROJECT_ID|relay\.walletconnect\.(?:org|com)|BOT_TOKEN/,
  );
}

function checkAsset(url, base, home) {
  if (url.startsWith("https:") || url.startsWith("data:")) return;
  const target = new URL(url, base).href;
  assert.ok(
    target.startsWith(home),
    `Asset outside the Pages directory: ${target}`,
  );
  const file = join("dist", target.slice(home.length));
  assert.ok(statSync(file).isFile(), file);
}

for (const prefix of ["/", "/crypto-haiku/"]) {
  const home = "https://example.github.io" + prefix;
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g))
    checkAsset(url, home, home);
  for (const css of assets.filter((file) => file.endsWith(".css"))) {
    const styles = readFileSync(join("dist/assets", css), "utf8");
    for (const [, url] of styles.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      checkAsset(url, home + "assets/" + css, home);
    }
  }

  const redirect = missing.match(/<script>([\s\S]+?)<\/script>/)[1];
  for (const path of ["epochs", "epochs/1", "about", "my", "mint"]) {
    const location = new URL(home + path);
    let result;
    location.replace = (value) => {
      result = value;
    };
    runInNewContext(redirect, { location, URL });
    assert.equal(result, home + "#/" + path);
  }
}

const originals = globSync(
  "src/assets/specials/**/*.{png,jpg,jpeg,gif,webp,avif}",
);
const images = assets
  .filter((name) => /\.(?:png|jpe?g|gif|webp|avif)$/.test(name))
  .map((name) => join("dist/assets", name));
for (const original of originals) {
  const source = readFileSync(original);
  assert.ok(
    images.some(
      (file) =>
        statSync(file).size === source.length &&
        readFileSync(file).equals(source),
    ),
    `The build must include an exact copy of ${original}.`,
  );
}

const metadata = "src/data/epochs/1/metadata";
for (const name of readdirSync(metadata).filter((file) =>
  file.endsWith(".json"),
)) {
  const { image } = JSON.parse(readFileSync(join(metadata, name), "utf8"));
  const file = image.replace("ipfs://", "").replace(/\.png$/, ".jpg");
  assert.ok(statSync(join("dist", file)).size > 0);
}

console.log(
  "The static files and legacy links work at the domain root and under /crypto-haiku/.",
);
