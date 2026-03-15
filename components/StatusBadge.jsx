export default function StatusBadge({ status, size = 'sm' }) {
  const map = {
    New:         'status-new',
    Assigned:    'status-assigned',
    'In Progress': 'status-progress',
    Pending:     'status-pending',
    Resolved:    'status-resolved',
    Escalated:   'status-escalated',
  };
  const cls = map[status] || 'bg-neo-muted/10 text-neo-muted border-neo-muted/20';
  return (
    <span className={`neo-badge ${cls} ${size === 'xs' ? 'text-[10px] px-2 py-0.5' : ''}`}>
      {status}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const map = {
    Low: 'severity-low',
    Medium: 'severity-medium',
    High: 'severity-high',
  };
  return (
    <span className={`neo-badge ${map[severity] || ''}`}>
      {severity}
    </span>
  );
}
