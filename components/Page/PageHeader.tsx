import React from 'react';

export const PageHeader: React.FC<{ title: string; description: string; children?: React.ReactNode }> = ({
  title,
  description,
  children,
}) => (
  <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-[65ch] text-textSecondary">{description}</p>
    </div>
    {children && <div className="flex flex-col gap-3 sm:flex-row sm:items-center">{children}</div>}
  </div>
);
