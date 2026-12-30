
import React, { useState } from 'react';
import { Search, Plus, Scale } from 'lucide-react';
import { RuleAmendment, ConstitutionContentAmendment } from '../../types';
import { Button } from '../Button/Button';
import { AmendmentCard } from './AmendmentCard';

interface AmendmentSectionProps {
  ruleAmendments: RuleAmendment[];
  contentAmendments: ConstitutionContentAmendment[];
  onAdd?: () => void;
  onDeleteRule?: (index: number) => void;
  onDeleteContent?: (index: number) => void;
  readOnly?: boolean;
  isChangelog?: boolean;
}

export const AmendmentSection: React.FC<AmendmentSectionProps> = ({ 
  ruleAmendments, 
  contentAmendments, 
  onAdd, 
  onDeleteRule, 
  onDeleteContent,
  readOnly = true,
  isChangelog = false
}) => {
  const [amendmentSearch, setAmendmentSearch] = useState('');

  const hasAmendments = ruleAmendments.length > 0 || contentAmendments.length > 0;

  // Dynamic base classes based on mode
  const containerClasses = isChangelog 
    ? 'w-full bg-transparent border-none p-0 flex flex-col' 
    : 'w-full bg-surface-primary border border-border rounded-xl p-5 sm:p-6 flex flex-col';

  return (
    <div className={containerClasses}>
        
        {/* Header */}
        {!isChangelog && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                <h2 className="text-xl font-bold text-textPrimary">Proposed changes</h2>
                
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={14} />
                        <input 
                            type="text" 
                            aria-label="Filter changes by reason"
                            placeholder="Filter by reason" 
                            value={amendmentSearch}
                            onChange={(e) => setAmendmentSearch(e.target.value)}
                            className="field pl-9"
                        />
                    </div>
                    {!readOnly && onAdd && (
                        <Button 
                            onClick={onAdd} 
                            iconLeft={<Plus size={16} className="group-hover:rotate-90 transition-transform duration-300" />} 
                            className="text-[13px] px-3 whitespace-nowrap group"
                        >
                            Add amendment
                        </Button>
                    )}
                </div>
            </div>
        )}

        {!isChangelog && hasAmendments && (
            <p className="-mt-3 mb-6 text-textSecondary">
                <strong className="text-textPrimary">{contentAmendments.length}</strong> to the structure,{' '}
                <strong className="text-textPrimary">{ruleAmendments.length}</strong> to the rules
            </p>
        )}

        {/* List Container */}
        <div className="w-full space-y-10">
            {/* Empty State */}
            {!hasAmendments && !isChangelog && (
                <div className="py-12 text-center flex flex-col items-center justify-center text-textSecondary border-2 border-dashed border-border/50 rounded-xl m-0 bg-hover">
                    <div className="bg-surface-primary p-4 rounded-full mb-4">
                        <Scale size={32} className="opacity-50" />
                    </div>
                    <p className="font-medium mb-1">No changes proposed</p>
                    {!readOnly && <p className="text-sm">Add an amendment to change the text of the constitution.</p>}
                </div>
            )}
            
            {!hasAmendments && isChangelog && (
                <div className="p-8 text-center border border-dashed border-border/50 rounded-xl text-textSecondary">
                    No structural or rule changes detected in this version.
                </div>
            )}

            {/* Content Amendments List */}
            {contentAmendments.length > 0 && (
                <div className="w-full">
                    <h3 className="font-bold text-textPrimary mb-4 text-xl tracking-tight">
                        Structure changes
                    </h3>
                    <div className="space-y-4 w-full">
                        {contentAmendments.map((amendment, idx) => {
                             if (!amendment.reason.toLowerCase().includes(amendmentSearch.toLowerCase())) return null;
                             return (
                                <AmendmentCard 
                                    key={`c-${idx}`} 
                                    amendment={amendment} 
                                    type="Content" 
                                    onDelete={!readOnly && onDeleteContent ? () => onDeleteContent(idx) : undefined} 
                                    hideReason={isChangelog}
                                    index={idx} // 0-based index for this array, usually content comes first
                                />
                             );
                        })}
                    </div>
                </div>
            )}

            {/* Rule Amendments List */}
            {ruleAmendments.length > 0 && (
                <div className="w-full">
                    <h3 className="font-bold text-textPrimary mb-4 text-xl tracking-tight">
                         Rule changes
                    </h3>
                    <div className="space-y-4 w-full">
                        {ruleAmendments.map((amendment, idx) => {
                            if (!amendment.reason.toLowerCase().includes(amendmentSearch.toLowerCase())) return null;
                            // Offset index by contentAmendments length if displayed in same sequence for IDs
                            const globalIndex = contentAmendments.length + idx;
                            return (
                                <AmendmentCard 
                                    key={`r-${idx}`} 
                                    amendment={amendment} 
                                    type="Rule" 
                                    onDelete={!readOnly && onDeleteRule ? () => onDeleteRule(idx) : undefined} 
                                    hideReason={isChangelog}
                                    index={globalIndex}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};
