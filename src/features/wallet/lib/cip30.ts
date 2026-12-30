import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';

import { addressFromHex, type CardanoNetwork, drepIdFromPublicKey } from '@/lib/cardano/addresses';
import { decodeValue } from '@/lib/cardano/wallet-value';

import type { InstalledWallet, WalletAccount } from '../types';

/** What CIP-30 `signData` returns, in hex. */
export interface DataSignature {
  signature: string;
  key: string;
}

/** The parts of the CIP-30 / CIP-95 API that GovCircle calls. */
interface WalletApi {
  getNetworkId(): Promise<number>;
  getBalance(): Promise<string>;
  getChangeAddress(): Promise<string>;
  getRewardAddresses(): Promise<string[]>;
  getExtensions?(): Promise<{ cip: number }[]>;
  signData(address: string, payload: string): Promise<DataSignature>;
  getUtxos(amount?: string): Promise<string[] | null>;
  signTx(transaction: string, partialSign: boolean): Promise<string>;
  submitTx(transaction: string): Promise<string>;
  cip95?: { getPubDRepKey(): Promise<string> };
}

interface InjectedWallet {
  name: string;
  icon?: string;
  isEnabled(): Promise<boolean>;
  enable(options?: { extensions: { cip: number }[] }): Promise<WalletApi>;
}

declare global {
  interface Window {
    cardano?: Record<string, InjectedWallet | undefined>;
  }
}

/** Eternl injects its name in lower case. */
const displayName = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

/** An icon is shown only when it carries its own data, so a wallet cannot make the page load an address. */
const safeIcon = (icon?: string) => (icon?.startsWith('data:image/') ? icon : undefined);

/** Lists what is really injected. Some wallets register the same provider under two keys. */
export function listInstalledWallets(): InstalledWallet[] {
  const seen = new Set<string>();
  return Object.entries(window.cardano ?? {})
    .flatMap(([id, wallet]) => {
      if (typeof wallet?.enable !== 'function' || !wallet.name || seen.has(wallet.name)) return [];
      seen.add(wallet.name);
      return [{ id, name: displayName(wallet.name), icon: safeIcon(wallet.icon) }];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export class WalletError extends Error {}

/** CIP-30 errors are `{ code, info }` objects without a `message`. */
function toWalletError(error: unknown, walletName: string): WalletError {
  if (error instanceof WalletError) return error;
  const { code, info, message } = (error ?? {}) as { code?: number; info?: string; message?: string };
  const detail = info || message || (typeof error === 'string' ? error : '');
  if (code === -3 || /declin|reject|refus|cancel|denied/i.test(detail)) {
    return new WalletError(
      `${walletName} did not approve the connection. Try again and choose Allow in the wallet.`,
    );
  }
  if (/account|wallet.*(set|found|exist)/i.test(detail)) {
    return new WalletError(
      `${walletName} has no account ready. Open it, unlock or select an account, then try again.`,
    );
  }
  return new WalletError(
    `${walletName} could not connect${detail ? `: ${detail}` : ''}. Check that it is unlocked, then try again.`,
  );
}

const GOVERNANCE = { extensions: [{ cip: 95 }] };

const isAccountChange = (error: unknown) => (error as { code?: number } | null)?.code === -4;

async function readAccount(walletId: string, wallet: InjectedWallet): Promise<WalletAccount> {
  const api = await wallet.enable(GOVERNANCE);
  const [networkId, balance, changeAddress, rewardAddresses] = await Promise.all([
    api.getNetworkId(),
    api.getBalance(),
    api.getChangeAddress(),
    api.getRewardAddresses(),
  ]);
  const network: CardanoNetwork = networkId === 1 ? 'mainnet' : 'preprod';
  if (!rewardAddresses[0]) {
    throw new WalletError(
      `${displayName(wallet.name)} returned no stake address, which GovCircle needs to identify you.`,
    );
  }

  let drepId: string | null = null;
  try {
    // A wallet may ignore an unsupported extension, so ask what was enabled.
    const extensions = (await api.getExtensions?.()) ?? [];
    if (api.cip95 && extensions.some((extension) => extension.cip === 95)) {
      drepId = drepIdFromPublicKey(await api.cip95.getPubDRepKey());
    }
  } catch (error) {
    if (isAccountChange(error)) throw error;
    console.warn('DRep key is not available from this wallet', error);
  }

  return {
    walletId,
    walletName: displayName(wallet.name),
    walletIcon: safeIcon(wallet.icon),
    network,
    address: addressFromHex(changeAddress),
    stakeAddress: addressFromHex(rewardAddresses[0]),
    balance: decodeValue(balance),
    drepId,
  };
}

export async function connectWallet(walletId: string): Promise<WalletAccount> {
  const wallet = window.cardano?.[walletId];
  if (!wallet) throw new WalletError('This wallet is no longer available. Reload the page and try again.');
  try {
    try {
      return await readAccount(walletId, wallet);
    } catch (error) {
      // The user switched account mid-read: enable() again returns the new one without a prompt.
      if (isAccountChange(error)) return await readAccount(walletId, wallet);
      throw error;
    }
  } catch (error) {
    throw toWalletError(error, displayName(wallet.name));
  }
}

/** Opens the wallet and makes sure that it still shows the account that the visitor sees on the page. */
async function openAccount(walletId: string, stakeAddress: string) {
  const wallet = window.cardano?.[walletId];
  if (!wallet) throw new WalletError('This wallet is no longer available. Reload the page and try again.');
  const name = displayName(wallet.name);
  const api = await wallet.enable(GOVERNANCE);
  const [rewardAddress] = await api.getRewardAddresses();
  if (!rewardAddress || addressFromHex(rewardAddress) !== stakeAddress) {
    throw new WalletError(`${name} is now on another account. Refresh your profile, then try again.`);
  }
  return { api, name, rewardAddress };
}

/** 5 ADA as CBOR. Covers the fee and what must stay on the change. */
const FUNDS_FOR_FEE = '1a004c4b40';

/** What a transaction needs from the wallet to pay its fee: unspent outputs and where the rest goes, in hex. */
export async function readFunds(
  walletId: string,
  stakeAddress: string,
): Promise<{ utxos: string[]; changeAddress: string }> {
  const { api, name } = await openAccount(walletId, stakeAddress);
  const [utxos, changeAddress] = await Promise.all([api.getUtxos(FUNDS_FOR_FEE), api.getChangeAddress()]);
  if (!utxos?.length) {
    throw new WalletError(`${name} needs about 5 ADA to pay the fee. Almost all of it stays yours.`);
  }
  return { utxos, changeAddress };
}

/** Asks the wallet to sign a transaction, sends it through the wallet, and returns its hash. */
export async function signAndSubmit(
  walletId: string,
  stakeAddress: string,
  transactionBody: string,
): Promise<string> {
  const { api, name } = await openAccount(walletId, stakeAddress);
  // A transaction is an array of its body, the signatures, whether scripts succeed, and extra data.
  const assemble = (signatures: string) => `84${transactionBody}${signatures}f5f6`;

  let signatures: string;
  try {
    signatures = await api.signTx(assemble('a0'), true);
  } catch (error) {
    console.warn('The wallet did not sign', error);
    throw new WalletError(`${name} did not sign. Nothing was sent. You can try again.`);
  }
  try {
    return await api.submitTx(assemble(signatures));
  } catch (error) {
    console.warn('The transaction was not accepted', error);
    throw new WalletError(
      `${name} could not confirm that it was sent. Look at the history in your wallet before you try again.`,
    );
  }
}

/**
 * Asks the wallet to sign a text with the key of its stake address. This proves who controls the account. It is
 * not a transaction and costs nothing.
 */
export async function signMessage(
  walletId: string,
  stakeAddress: string,
  message: string,
): Promise<DataSignature> {
  const { api, name, rewardAddress } = await openAccount(walletId, stakeAddress);
  try {
    return await api.signData(rewardAddress, bytesToHex(utf8ToBytes(message)));
  } catch (error) {
    console.warn('The wallet did not sign', error);
    throw new WalletError(`${name} did not sign the message. Nothing was changed. You can try again.`);
  }
}

/** True when the user already allowed this site, so connecting shows no prompt. */
export async function isAlreadyAllowed(walletId: string): Promise<boolean> {
  try {
    return (await window.cardano?.[walletId]?.isEnabled()) ?? false;
  } catch {
    return false;
  }
}
