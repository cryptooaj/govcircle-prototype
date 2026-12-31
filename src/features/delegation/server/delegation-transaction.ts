import 'server-only';

import {
  Certificate,
  CertificatesBuilder,
  Credential,
  DRep,
  Ed25519KeyHash,
  ScriptHash,
  StakeRegistration,
  VoteDelegation,
} from '@emurgo/cardano-serialization-lib-nodejs';

import {
  ALWAYS_ABSTAIN,
  ALWAYS_NO_CONFIDENCE,
  isStandingChoice,
} from '@/features/governance/lib/standing-choices';
import { isRegisteredDrep, isStakeRegistered } from '@/features/governance/server/governance-service';
import {
  answerWithTransaction,
  buildWalletTransaction,
  getTransactionTerms,
  toBigNum,
  type TransactionTerms,
} from '@/features/governance/server/wallet-transaction';
import type { PreparedTransaction } from '@/features/governance/types';
import { drepCredential, stakeKeyHash } from '@/lib/cardano/addresses';

import { canDelegateOn } from '../lib/delegation-networks';
import type { DelegationAnswer, DelegationRequest } from '../types';

function toDrep(choice: string): DRep {
  if (choice === ALWAYS_ABSTAIN) return DRep.new_always_abstain();
  if (choice === ALWAYS_NO_CONFIDENCE) return DRep.new_always_no_confidence();
  const credential = drepCredential(choice);
  if (!credential) throw new Error('The DRep id is not valid');
  return credential.kind === 'key'
    ? DRep.new_key_hash(Ed25519KeyHash.from_bytes(credential.hash))
    : DRep.new_script_hash(ScriptHash.from_bytes(credential.hash));
}

interface DelegationTransactionParts extends DelegationRequest, TransactionTerms {
  isStakeRegistered: boolean;
}

/**
 * Builds a transaction that gives the voting power of one account to one choice. An account that the network does not
 * know yet is registered first, which takes a deposit. It does nothing more.
 */
export function buildDelegationTransaction(parts: DelegationTransactionParts): PreparedTransaction {
  const keyHash = stakeKeyHash(parts.stakeAddress);
  if (!keyHash) throw new Error('The stake address has no key');
  const account = Credential.from_keyhash(Ed25519KeyHash.from_bytes(keyHash));

  const certificates = CertificatesBuilder.new();
  // One certificate could do both, but not every hardware wallet can sign that one.
  if (!parts.isStakeRegistered) {
    const deposit = toBigNum(parts.rules.key_deposit);
    certificates.add(Certificate.new_reg_cert(StakeRegistration.new_with_explicit_deposit(account, deposit)));
  }
  certificates.add(Certificate.new_vote_delegation(VoteDelegation.new(account, toDrep(parts.choice))));

  return buildWalletTransaction({
    ...parts,
    addContent: (builder) => builder.set_certs_builder(certificates),
  });
}

/** Checks that the choice would count, and prepares the transaction for the wallet to sign. */
export async function prepareDelegation(request: DelegationRequest): Promise<DelegationAnswer> {
  const { network, stakeAddress, choice } = request;
  if (!canDelegateOn(network)) return { state: 'refused', reason: 'delegation-disabled' };

  const [isRegistered, isKnownAccount, terms] = await Promise.all([
    isStandingChoice(choice) || isRegisteredDrep(network, choice),
    isStakeRegistered(network, stakeAddress),
    getTransactionTerms(network),
  ]);
  if (!isRegistered) return { state: 'refused', reason: 'drep-not-registered' };

  return answerWithTransaction(() =>
    buildDelegationTransaction({ ...request, ...terms, isStakeRegistered: isKnownAccount }),
  );
}
