# Crypto Haiku

Vite builds a static React site for GitHub Pages. The application uses TypeScript and SCSS modules.
ESLint loads the default rules from `eslint-config-the-only-perfect`.

## Build and check

Use Node.js 26.15.0 and npm. The build does not require credentials or a connection to Ethereum.

```sh
nvm use
npm ci --ignore-scripts
npm run lint
npm test
npm run build
npm run check:dist
```

Vite writes the site to `dist/`. The relative asset URLs work under a repository path and at the domain root.
React Router uses hash links, such as `#/epochs/1`. The static 404 page redirects links from the previous site.

## GitHub Pages

1. Open **Settings → Pages** in the GitHub repository.
2. Select **GitHub Actions** as the source.
3. Push the signed changes to `main`.

The workflow checks the project and publishes only `dist/`. You can also run the workflow manually on `main`.

## Archive

Open `#/epochs` for the current epoch. Each folder opens with a preview grid.

- `epoch_01/` shows the ordinary works from the first epoch at `#/epochs/1`.
- `specials/` shows special editions from all epochs at `#/specials`.
- `my_haiku/` shows both types of work from the connected wallet at `#/my`.

A file link includes the folder and the hash, for example `#/epochs/1?file=cbaab1f9`.
Select a file or preview to read a poem. Use the arrow keys to browse. Press Escape to return to the grid.
On a phone, tap the folder name to see the file list. Select **previews** to return to the grid.

The first eight hex digits of the Keccak-256 hash of the UTF-8 poem form its filename.
The archive preserves line breaks. If names repeat, the archive hashes the work identifier and a counter to make a short suffix.
If IPFS has no poem, the archive uses the metadata URI until the next successful refresh.

Ethereum block 26701007 confirmed all 15 works in the first epoch.
The archive can show those previews before the first RPC response. The live volume takes precedence.
Select the epoch name in the footer to read its story.

## Ethereum and IPFS

The browser reads Ethereum Mainnet directly. It refreshes the collection every minute while the tab is visible.
The site checks all token references at the same block.
The gallery reads the first epoch from local files and discovers special editions through the contract.
New special editions require no new build.

The browser reads each special edition's metadata through two IPFS gateways.
The gallery retries missing metadata on the next refresh.

The site uses the image CID from the `image` field to find a local copy.
If the copy is missing or fails to load, the site tries both IPFS gateways in order.
The site preserves the original image format, including GIF.

To add a local copy, use the original file and its exact image CID.
For `ipfs://<CID>`, save the file as `src/assets/specials/<CID>.png` with its actual extension.
For `ipfs://<CID>/art/night.gif`, save the file as `src/assets/specials/<CID>/art/night.gif`.
Vite indexes PNG, JPG, JPEG, GIF, WebP and AVIF files with lowercase extensions during the build.
Publish the new build to serve the local copy. The contract still controls which works appear.

The site uses public Ethereum endpoints by default. To select a different public endpoint, set `VITE_ETH_RPC_URL` before the build.
GitHub Actions reads it from the optional repository variable with the same name.
Vite includes its value in the public files. Do not put credentials in the URL.

RainbowKit shows the wallet, account, and network dialogs. Wagmi discovers EIP-6963 extensions and supports the injected browser wallet.
Use the account button to disconnect. Use your extension to change accounts.
Minting requires Ethereum Mainnet.
The public gallery works without a wallet.

Wagmi includes WalletConnect in its dependency tree. This site registers only browser wallets.
It requires no project ID and offers no QR login.
