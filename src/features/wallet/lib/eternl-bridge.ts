import { initCardanoDAppConnectorBridge } from '@eternl/cardano-dapp-connector-bridge';

const BRIDGE_MESSAGE_TYPE = 'cardano-dapp-connector-bridge';

export function isEternlOrigin(origin: string): boolean {
  if (!URL.canParse(origin)) return false;
  const { protocol, hostname } = new URL(origin);
  return protocol === 'https:' && (hostname === 'eternl.io' || hostname.endsWith('.eternl.io'));
}

/**
 * Eternl's in-app browser shows dApps in a frame and offers its wallet through `postMessage`.
 *
 * The bridge library trusts any sender, so another page could pose as the wallet. This listener is
 * registered first and drops bridge messages that do not come from Eternl's own frame.
 */
export function listenForEternlBridge(onReady: () => void) {
  if (window.parent === window) return;
  window.addEventListener('message', (event: MessageEvent<{ type?: unknown } | null>) => {
    if (event.data?.type !== BRIDGE_MESSAGE_TYPE) return;
    if (event.source !== window.parent || !isEternlOrigin(event.origin)) event.stopImmediatePropagation();
  });
  initCardanoDAppConnectorBridge(onReady);
}
