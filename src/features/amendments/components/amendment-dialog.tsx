'use client';

import { FileText, Pencil, Plus, Scale, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogFooter } from '@/components/ui/dialog';
import { Notice } from '@/components/ui/notice';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { groupRulesByPart } from '@/features/constitution/lib/constitution-tree';
import type { ConstitutionVersion } from '@/features/constitution/types';

import {
  type AmendmentForm,
  type AmendmentTarget,
  EMPTY_AMENDMENT_FORM,
  selectTarget,
  toAmendment,
} from '../lib/amendment-form';
import type { Amendment } from '../types';

import { AmendmentFields } from './amendment-fields';
import { TargetPicker, TopLevelOption } from './target-picker';

const KINDS = [
  { value: 'rule', label: 'Rule', icon: Scale },
  { value: 'part', label: 'Part', icon: FileText },
] as const;

const ACTIONS = [
  { value: 'Edit', label: 'Edit', icon: Pencil },
  { value: 'Add', label: 'Add', icon: Plus },
  { value: 'Remove', label: 'Remove', icon: Trash2 },
] as const;

function describeTarget(target: AmendmentTarget) {
  switch (target.kind) {
    case 'rule':
      return target.rule.content;
    case 'part':
      return target.part.title;
    case 'top-level':
      return 'Top level of the constitution';
  }
}

/** New items need an id until the backend gives them one. Negative, so it never meets an existing id. */
const createTemporaryId = () => -Date.now();

interface AmendmentDialogProps {
  constitution: ConstitutionVersion;
  onSave: (amendment: Amendment) => void;
  onClose: () => void;
}

export function AmendmentDialog({ constitution, onSave, onClose }: AmendmentDialogProps) {
  const { parts, rules, version } = constitution;
  const rulesByPart = useMemo(() => groupRulesByPart(rules), [rules]);
  const [form, setForm] = useState<AmendmentForm>(EMPTY_AMENDMENT_FORM);
  const { kind, action, target } = form;

  const change = (changes: Partial<AmendmentForm>) => setForm((current) => ({ ...current, ...changes }));
  const pickTarget = (next: AmendmentTarget) => setForm((current) => selectTarget(current, next, parts));
  /** The kind and the action decide what can be chosen, so the choice starts again. */
  const restart = (changes: Partial<AmendmentForm>) =>
    setForm(({ reason, kind, action }) => ({ ...EMPTY_AMENDMENT_FORM, reason, kind, action, ...changes }));

  // A new item is placed inside a part, also when the item is a rule.
  const pick = action === 'Add' ? 'part' : kind;
  const isComplete = toAmendment(form, parts, 0) !== null;

  const save = () => {
    const amendment = toAmendment(form, parts, createTemporaryId());
    if (!amendment) return;
    onSave(amendment);
    onClose();
  };

  return (
    <Dialog
      layout="large"
      title="Add an amendment"
      description={`You are changing version ${version} of the constitution.`}
      onClose={onClose}
    >
      <div className="flex min-h-0 flex-1 flex-col border-t border-border md:flex-row">
        <div className="h-[32%] shrink-0 overflow-y-auto border-b border-border bg-surface-muted p-2 md:h-auto md:w-2/5 md:border-r md:border-b-0">
          {kind === 'part' && action === 'Add' && (
            <TopLevelOption
              isPicked={target?.kind === 'top-level'}
              onPick={() => pickTarget({ kind: 'top-level' })}
            />
          )}
          <TargetPicker
            key={pick}
            parts={parts}
            rulesByPart={rulesByPart}
            pick={pick}
            target={target}
            onPick={pickTarget}
          />
        </div>

        <div className="min-h-0 min-w-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-8">
          <div className="space-y-4">
            <SegmentedControl
              label="Change a"
              options={[...KINDS]}
              value={kind}
              onChange={(value) => restart({ kind: value })}
            />
            <SegmentedControl
              label="Action"
              options={[...ACTIONS]}
              value={action}
              onChange={(value) => restart({ action: value })}
            />
          </div>

          {target ? (
            <>
              <div className="rounded-lg bg-primary/10 p-4">
                <p className="mb-1 text-[13px] font-bold text-primary">
                  {action === 'Add' ? 'Adding to' : 'Current text'}
                </p>
                <p className="line-clamp-3 font-medium">{describeTarget(target)}</p>
              </div>
              <AmendmentFields form={form} onChange={change} />
            </>
          ) : (
            <Notice tone="warning">
              Choose the {pick} {action === 'Add' ? 'to add to' : `to ${action.toLowerCase()}`} from the list.
            </Notice>
          )}
        </div>
      </div>
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={save} disabled={!isComplete}>
          Add amendment
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
