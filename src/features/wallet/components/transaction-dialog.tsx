'use client';

import { type ReactNode, useEffect, useEffectEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { CopyableId } from '@/components/ui/copyable-id';
import { Dialog, DialogBody, DialogFooter } from '@/components/ui/dialog';
import { ExternalLink } from '@/components/ui/external-link';
import { Notice } from '@/components/ui/notice';
import type { PreparedTransaction, WalletFunds } from '@/features/governance/types';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { formatExactAda } from '@/lib/cardano/format';
import { transactionUrl } from '@/lib/cardano/tool-links';

import { readFunds, signAndSubmit } from '../lib/cip30';
import type { WalletAccount } from '../types';

const messageOf = (reason: unknown) =>
  reason instanceof Error ? reason.message : 'The wallet did not answer.';

interface TransactionDialogProps {
  title: string;
  account: WalletAccount;
  /** Builds the transaction. Rejects with a message that can be shown to the visitor. */
  prepare: (funds: WalletFunds) => Promise<PreparedTransaction>;
  /** Says what the transaction does. */
  children: ReactNode;
  sentTitle: string;
  sentText: ReactNode;
  onSent: () => void;
  onClose: () => void;
}

/** Says what a transaction does and costs before the wallet opens, then has the wallet sign and send it. */
export function TransactionDialog(props: TransactionDialogProps) {
  const { title, account, prepare, children, sentTitle, sentText, onSent, onClose } = props;
  const { walletId, stakeAddress, network } = account;
  const [attempt, setAttempt] = useState(0);
  const [transaction, setTransaction] = useState<PreparedTransaction | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [error, setError] = useState('');
  const [transactionHash, setTransactionHash] = useState<string | null>(null);

  const prepareTransaction = useEffectEvent(async () => prepare(await readFunds(walletId, stakeAddress)));

  useEffect(() => {
    let isCurrent = true;
    prepareTransaction()
      .then((prepared) => isCurrent && setTransaction(prepared))
      .catch((reason: unknown) => isCurrent && setError(messageOf(reason)));
    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  const handlePrepareAgain = () => {
    setError('');
    setAttempt(attempt + 1);
  };

  const handleSign = async (body: string) => {
    setError('');
    setIsSigning(true);
    try {
      setTransactionHash(await signAndSubmit(walletId, stakeAddress, body));
      onSent();
    } catch (reason) {
      setError(messageOf(reason));
    } finally {
      setIsSigning(false);
    }
  };

  if (transactionHash) {
    return (
      <Dialog title={sentTitle} layout="small" onClose={onClose}>
        <DialogBody>
          <SentMark />
          <p>{sentText}</p>
          <ExternalLink href={transactionUrl(network, transactionHash)}>See the transaction</ExternalLink>
          <ShownIn mode="professional">
            <CopyableId label="Transaction" value={transactionHash} />
          </ShownIn>
        </DialogBody>
        <DialogFooter>
          <Button onClick={onClose}>Done</Button>
        </DialogFooter>
      </Dialog>
    );
  }

  return (
    <Dialog title={title} layout="small" onClose={onClose}>
      <DialogBody className="space-y-4">
        {children}
        {(transaction || !error) && <Costs transaction={transaction} />}
        {error && <Notice tone="error">{error}</Notice>}
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        {error && !transaction ? (
          <Button onClick={handlePrepareAgain}>Try again</Button>
        ) : (
          <Button
            onClick={() => transaction && handleSign(transaction.body)}
            disabled={!transaction || isSigning}
          >
            {isSigning ? 'Waiting for your wallet…' : 'Sign in wallet'}
          </Button>
        )}
      </DialogFooter>
    </Dialog>
  );
}

/** The one moment worth celebrating: the circle closes, then the check follows. */
function SentMark() {
  return (
    <svg viewBox="0 0 48 48" className="mb-4 size-14 text-success" aria-hidden="true">
      <circle cx="24" cy="24" r="24" className="pop-in fill-success/15" />
      <path
        d="M14 25l7 7 13-15"
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="draw-in wait-100"
      />
    </svg>
  );
}

/** The exact amounts in the transaction that the wallet is about to show. */
function Costs({ transaction }: { transaction: PreparedTransaction | null }) {
  const hasDeposit = transaction !== null && transaction.deposit !== '0';
  return (
    <dl role="status" className="rounded-xl bg-surface-muted p-4 text-[15px]">
      <div className="flex justify-between gap-4">
        <dt>Network fee</dt>
        <dd className="font-semibold tabular-nums">
          {transaction ? (
            <span className="fade-in">{formatExactAda(BigInt(transaction.fee))} ADA</span>
          ) : (
            'Working it out…'
          )}
        </dd>
      </div>
      {hasDeposit && (
        <div className="enter mt-2 flex justify-between gap-4 border-t border-border pt-2">
          <dt>
            Deposit
            <span className="block text-sm text-muted">
              Paid once, because Cardano does not know this account yet. You get it back if you ever close the
              account.
            </span>
          </dt>
          <dd className="shrink-0 font-semibold tabular-nums">
            {formatExactAda(BigInt(transaction.deposit))} ADA
          </dd>
        </div>
      )}
    </dl>
  );
}
