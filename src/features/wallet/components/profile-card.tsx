import type { FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { RoleBadges } from '@/features/people/components/role-badges';

import type { WalletProfile } from '../types';

const MAX_NAME_LENGTH = 40;

interface ProfileCardProps {
  profile: WalletProfile;
  onRename: (name: string) => void;
}

export function ProfileCard({ profile, onRename }: ProfileCardProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onRename(String(new FormData(event.currentTarget).get('name') ?? ''));
  };

  return (
    <Card>
      <h2 className="mb-4 text-xl font-bold">How you appear to others</h2>
      <form key={profile.id} className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={handleSubmit}>
        <FormField label="Display name" className="flex-1">
          <input
            name="name"
            defaultValue={profile.username}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="nickname"
            className="field font-normal"
          />
        </FormField>
        <Button type="submit" variant="secondary">
          Save name
        </Button>
      </form>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-[15px] text-muted" role="status">
        Posting as <strong className="text-foreground">{profile.username}</strong> {profile.handle}
        <RoleBadges roles={profile.roles} />
      </p>
    </Card>
  );
}
