import React from 'react';
import { EndMark } from './EndMark';
import { HairlineRule } from './HairlineRule';

export interface EditorialEndRuleProps {
  className?: string;
}

export function EditorialEndRule({ className = '' }: EditorialEndRuleProps) {
  return (
    <div className={`mt-14 flex items-center gap-4 ${className}`}>
      <HairlineRule className="flex-1 my-0" />
      <EndMark className="ml-0" />
      <HairlineRule className="flex-1 my-0" />
    </div>
  );
}
