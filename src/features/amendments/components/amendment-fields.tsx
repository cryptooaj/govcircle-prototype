import { FormField } from '@/components/ui/form-field';
import { Notice } from '@/components/ui/notice';
import { CONSTITUTION_PART_TYPES, type ConstitutionPartType } from '@/features/constitution/types';

import { type AmendmentForm, REASON_LENGTH } from '../lib/amendment-form';

interface AmendmentFieldsProps {
  form: AmendmentForm;
  onChange: (changes: Partial<AmendmentForm>) => void;
}

/** The fields that fit the chosen kind and action. */
export function AmendmentFields({ form, onChange }: AmendmentFieldsProps) {
  const position = (
    <FormField label="Position" className="flex-1">
      <input
        type="number"
        min={1}
        value={form.order}
        onChange={(event) => onChange({ order: Math.max(1, event.target.valueAsNumber || 1) })}
        className="field font-normal"
      />
    </FormField>
  );

  return (
    <div className="space-y-4">
      <FormField
        label={`Reason, ${REASON_LENGTH.min} to ${REASON_LENGTH.max} characters`}
        hint={`${form.reason.length}/${REASON_LENGTH.max}`}
      >
        <textarea
          value={form.reason}
          onChange={(event) => onChange({ reason: event.target.value })}
          placeholder="Why is this needed?"
          maxLength={REASON_LENGTH.max}
          className="field min-h-20 font-normal"
        />
      </FormField>

      {form.action === 'Remove' && (
        <Notice tone="warning">
          {form.kind === 'rule'
            ? 'This removes the chosen rule.'
            : 'This removes the chosen part. Remove the rules and parts inside it first, or the amendment may be invalid.'}
        </Notice>
      )}

      {form.action !== 'Remove' && form.kind === 'rule' && (
        <>
          <FormField label="Rule text">
            <textarea
              value={form.content}
              onChange={(event) => onChange({ content: event.target.value })}
              className="field min-h-32 font-normal"
            />
          </FormField>
          {position}
        </>
      )}

      {form.action !== 'Remove' && form.kind === 'part' && (
        <>
          <FormField label="Title">
            <input
              value={form.title}
              onChange={(event) => onChange({ title: event.target.value })}
              className="field font-normal"
            />
          </FormField>
          <div className="flex gap-4">
            <FormField label="Type" className="flex-1">
              <select
                value={form.type}
                onChange={(event) => onChange({ type: event.target.value as ConstitutionPartType })}
                className="field font-normal"
              >
                {CONSTITUTION_PART_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </FormField>
            {position}
          </div>
        </>
      )}
    </div>
  );
}
