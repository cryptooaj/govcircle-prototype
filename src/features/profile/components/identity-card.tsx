'use client';

import { Camera } from 'lucide-react';
import { type ChangeEvent, type FormEvent, useState } from 'react';

import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { RoleBadges } from '@/features/people/components/role-badges';

import { readAvatar } from '../lib/read-avatar';
import type { Viewer } from '../types';

import { useProfile } from './profile-provider';

const MAX_NAME_LENGTH = 40;

/** The person's picture, name and roles, as others see them. */
export function IdentityCard({ viewer }: { viewer: Viewer }) {
  const { setDisplayName, setAvatar } = useProfile();
  const [error, setError] = useState('');

  const handlePicture = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setAvatar(await readAvatar(file));
      setError('');
    } catch {
      setError('This file is not a picture that your browser can open. Try a JPG or PNG.');
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDisplayName(String(new FormData(event.currentTarget).get('name') ?? ''));
  };

  return (
    <Card>
      <h2 className="mb-4 text-xl font-bold">How you appear to others</h2>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="flex items-center gap-4 sm:flex-col sm:gap-2">
          <Avatar src={viewer.avatarUrl} size="lg" />
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-[15px] font-semibold text-primary focus-within:outline-2 hover:underline">
            <Camera size={17} aria-hidden="true" />
            Change picture
            <input type="file" accept="image/*" className="sr-only" onChange={handlePicture} />
          </label>
        </div>
        <div className="min-w-0 flex-1">
          <form
            key={viewer.id}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={handleSubmit}
          >
            <FormField label="Display name" className="flex-1">
              <input
                name="name"
                defaultValue={viewer.username}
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
            Posting as <strong className="text-foreground">{viewer.username}</strong> {viewer.handle}
            <RoleBadges roles={viewer.roles} />
          </p>
          {error && (
            <p role="alert" className="mt-2 text-[15px] text-error">
              {error}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
