'use client';

import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { CopyableId } from '@/components/ui/copyable-id';
import { Dialog, DialogBody, DialogFooter } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Notice } from '@/components/ui/notice';

import { ownershipMessage } from '../lib/ownership-message';
import { parseSignerOutput } from '../lib/signer-output';
import type { ProvableRoleType } from '../types';

import { useProfile } from './profile-provider';

const ROLES = {
  SPO: {
    title: 'Prove that you run a stake pool',
    idLabel: 'Pool id',
    idPrefix: 'pool1',
    keyFile: 'cold.skey',
    keyName: 'the cold key of your pool',
  },
  CC: {
    title: 'Prove that you are on the committee',
    idLabel: 'Committee hot id',
    idPrefix: 'cc_hot1',
    keyFile: 'cc-hot.skey',
    keyName: 'your committee hot key',
  },
};

interface RoleProofDialogProps {
  role: ProvableRoleType;
  profileId: string;
  onClose: () => void;
}

/** Walks through a signature made on another computer. The secret key never comes near the browser. */
export function RoleProofDialog({ role, profileId, onClose }: RoleProofDialogProps) {
  const { proveRole } = useProfile();
  const [issuedAt] = useState(() => new Date().toISOString());
  const [id, setId] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const { title, idLabel, idPrefix, keyFile, keyName } = ROLES[role];

  // The id goes into a shell command, so only the characters of a Cardano id are let through.
  const isIdReady = id.startsWith(idPrefix) && /^[a-z0-9_]{50,100}$/.test(id);
  const claim = { subject: role, id, profileId, issuedAt };
  const command = `cardano-signer sign --data "${ownershipMessage(claim)}" --secret-key ${keyFile}`;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const signed = parseSignerOutput(output);
    if (!signed) {
      setError('Paste the whole line that the command printed: the signature, a space, and the public key.');
      return;
    }
    setError('');
    setIsChecking(true);
    try {
      await proveRole({ ...claim, ...signed });
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The check did not answer.');
      setIsChecking(false);
    }
  };

  return (
    <Dialog
      title={title}
      description={`You sign a short text with ${keyName}, on the computer that holds it.`}
      onClose={onClose}
    >
      <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
        <DialogBody className="space-y-5">
          <Notice tone="warning">
            Never paste a secret key or a recovery phrase here. GovCircle only needs the signature.
          </Notice>
          <FormField label={idLabel}>
            <input
              value={id}
              onChange={(event) => setId(event.target.value.trim())}
              placeholder={`${idPrefix}…`}
              autoComplete="off"
              spellCheck={false}
              className="field font-mono text-sm font-normal"
            />
          </FormField>
          {isIdReady && (
            <>
              <div className="rounded-xl bg-surface-muted px-4 py-2">
                <CopyableId label="Run this where the key is, within 24 hours" value={command} />
              </div>
              <FormField label="What the command printed">
                <textarea
                  value={output}
                  onChange={(event) => setOutput(event.target.value)}
                  placeholder="signature, a space, then the public key"
                  autoComplete="off"
                  spellCheck={false}
                  className="field min-h-28 font-mono text-sm font-normal break-all"
                />
              </FormField>
            </>
          )}
          {role === 'CC' && (
            <p className="text-sm text-muted">
              A committee seat that is controlled by a script cannot be proven with one key yet.
            </p>
          )}
          {error && <Notice tone="error">{error}</Notice>}
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isIdReady || !output.trim() || isChecking}>
            {isChecking ? 'Checking on Cardano…' : 'Check signature'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
