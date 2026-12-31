import type { CardanoNetwork } from './addresses';

const EXPLORERS: Record<CardanoNetwork, string> = {
  mainnet: 'https://cardanoscan.io',
  preprod: 'https://preprod.cardanoscan.io',
};

export const transactionUrl = (network: CardanoNetwork, hash: string) =>
  `${EXPLORERS[network]}/transaction/${encodeURIComponent(hash)}`;

/** GovTool delegates and votes on both networks. */
export const GOVTOOL_URL: Record<CardanoNetwork, string> = {
  mainnet: 'https://gov.tools',
  preprod: 'https://preprod.gov.tools',
};

export const govToolDrepUrl = (network: CardanoNetwork, drepId: string) =>
  `${GOVTOOL_URL[network]}/drep_directory/${encodeURIComponent(drepId)}`;
