import React from 'react';
import { Badge } from '../ui/Badge';

export const StatusBadge = ({ status }) => {
  const mapping = {
    'Reported': { variant: 'info', label: 'Reported' },
    'Under Review': { variant: 'warning', label: 'Under Review' },
    'In Progress': { variant: 'secondary', label: 'In Progress' },
    'Resolved': { variant: 'primary', label: 'Resolved' },
  };

  const current = mapping[status] || { variant: 'neutral', label: status };

  return <Badge variant={current.variant}>{current.label}</Badge>;
};
