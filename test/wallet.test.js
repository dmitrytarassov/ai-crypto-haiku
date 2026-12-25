import { BrowserProvider } from "ethers";
import {
  connect,
  disconnect,
  getAccount,
  getConnectorClient,
  switchChain,
} from "wagmi/actions";

import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { test } from "node:test";

import { createWalletConfig } from "../src/providers/walletConfig.ts";

const rpc = ["https://rpc.invalid"];
const first = "0x0000000000000000000000000000000000000011";
const second = "0x0000000000000000000000000000000000000022";

function mockExtension(t) {
  const provider = new EventEmitter();
  let chain = "0x1";
  let account = first;
  provider.request = async ({ method, params }) => {
    switch (method) {
      case "eth_accounts":
      case "eth_requestAccounts":
        return [account];
      case "eth_chainId":
        return chain;
      case "wallet_requestPermissions":
        return [{ caveats: [{ value: [account] }] }];
      case "wallet_revokePermissions":
        return null;
      case "wallet_switchEthereumChain":
        provider.emit("chainChanged", params[0].chainId);
        return null;
      default:
        assert.fail("Unexpected wallet request " + method);
    }
  };
  provider.on("chainChanged", (id) => {
    chain = id;
  });
  provider.on("accountsChanged", ([address]) => {
    account = address;
  });
  globalThis.window = Object.assign(new EventTarget(), {
    location: new URL("https://example.invalid/crypto-haiku/"),
  });
  t.after(() => {
    delete globalThis.window;
  });
  return provider;
}

test("The site only registers the injected connector without an extension", async () => {
  const { connectors, chains } = createWalletConfig(rpc);
  assert.deepEqual(
    chains.map((chain) => chain.id),
    [1],
  );
  assert.deepEqual(
    connectors.map((connector) => connector.id),
    ["injected"],
  );
  assert.equal(await connectors[0].getProvider(), undefined);
});

test("RainbowKit connects to a legacy browser wallet and disconnects", async (t) => {
  const provider = mockExtension(t);
  window.ethereum = provider;
  const config = createWalletConfig(rpc);
  await connect(config, { connector: config.connectors[0] });
  assert.equal(getAccount(config).address, first);
  await disconnect(config);
  assert.equal(getAccount(config).isConnected, false);
});

test("The wallet stays disconnected when the user declines access", async (t) => {
  const provider = mockExtension(t);
  window.ethereum = provider;
  provider.request = async () => {
    throw Object.assign(new Error("User rejected the request."), {
      code: 4001,
    });
  };
  const config = createWalletConfig(rpc);
  await assert.rejects(connect(config, { connector: config.connectors[0] }), {
    code: 4001,
  });
  assert.equal(getAccount(config).status, "disconnected");
});

test("Wagmi discovers an EIP-6963 wallet and tracks the account and network", async (t) => {
  const provider = mockExtension(t);
  const info = {
    uuid: "aa203040-a0e3-4f70-ae00-020000000000",
    name: "Test wallet",
    icon: "data:image/png;base64,AA==",
    rdns: "org.example.wallet",
  };
  window.addEventListener("eip6963:requestProvider", () => {
    window.dispatchEvent(
      new CustomEvent("eip6963:announceProvider", {
        detail: { info, provider },
      }),
    );
  });
  const config = createWalletConfig(rpc);
  const connector = config.connectors.find((item) => item.id === info.rdns);
  assert.equal(connector?.type, "injected");
  await connect(config, { connector, chainId: 1 });
  assert.equal(getAccount(config).address, first);
  provider.emit("accountsChanged", [second]);
  assert.equal(getAccount(config).address, second);

  provider.emit("chainChanged", "0x89");
  assert.equal(getAccount(config).chainId, 137);
  await assert.rejects(getConnectorClient(config, { chainId: 1 }), {
    name: "ConnectorChainMismatchError",
  });
  await switchChain(config, { chainId: 1 });
  assert.equal(getAccount(config).chainId, 1);

  const client = await getConnectorClient(config, {
    chainId: 1,
    account: second,
    connector,
  });
  const reader = new BrowserProvider(client.transport, "any");
  t.after(() => reader.destroy());
  assert.equal((await reader.getNetwork()).chainId, 1n);
  assert.equal((await reader.getSigner(second)).address, second);
  await disconnect(config);
  assert.equal(getAccount(config).address, undefined);
});
