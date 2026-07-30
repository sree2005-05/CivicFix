import React from 'react';
import { Badge } from '../ui/Badge';

export const PriorityBadge = ({ priority }) => {
  const mapping = {
    'Low': { variant: 'neutral', label: 'Low' },
    'Medium': { variant: 'info', label: 'Medium' },
    'High': { variant: 'warning', label: 'High' },
    'Critical': { variant: 'danger', label: 'Critical' },
  };

  const current = mapping[priority] || { variant: 'neutral', label: priority };

  return <Badge variant={current.variant}>{current.label}</Badge>;
};
