import React from 'react';
import { Search } from 'lucide-react';

interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export const SearchField: React.FC<SearchFieldProps> = ({ label, value, onChange }) => (
  <div className="relative w-full sm:w-72">
    <Search
      size={18}
      className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-textSecondary"
      aria-hidden="true"
    />
    <input
      type="search"
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="field pl-10"
    />
  </div>
);
