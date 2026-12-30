import React from 'react';

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-surface-primary border border-border rounded-xl p-5 sm:p-6 ${className}`}>{children}</div>
);
