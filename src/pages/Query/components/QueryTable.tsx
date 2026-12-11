import { Eye, Trash2 } from 'lucide-react';
import { RowActionsMenu } from '../../../components/ui/RowActionsMenu';
import type { ContactSubmission } from '../../../api/contact';
import { formatDate } from '../../../utils/format';
import { QUERY_TABLE_HEADERS } from '../utils/queryHelpers';

interface QueryTableProps {
  queries: ContactSubmission[];
  onView: (query: ContactSubmission) => void;
  onDelete: (query: ContactSubmission) => void;
  canDelete: boolean;
}

export function QueryTable({ queries, onView, onDelete, canDelete }: QueryTableProps) {
  return (
    <div className="glass-panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[860px]">
          <thead>
            <tr className="border-b border-brand-border bg-brand-dark/40">
              {QUERY_TABLE_HEADERS.map((header) => (
                <th
                  key={header}
                  className="px-4 py-3 text-[10px] font-bold text-text-muted uppercase tracking-wider"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {queries.map((query) => (
              <tr
                key={query.id}
                className="border-b border-brand-border/60 hover:bg-brand-hover/50 transition-colors"
              >
                <td className="px-4 py-3.5 text-[13px] font-semibold text-text-primary">
                  {query.name}
                </td>
                <td className="px-4 py-3.5 text-xs text-text-secondary">{query.email}</td>
                <td className="px-4 py-3.5 text-xs text-text-secondary">
                  {query.phone || '—'}
                </td>
                <td className="px-4 py-3.5 text-xs text-text-secondary max-w-[160px] truncate">
                  {query.subject || '—'}
                </td>
                <td className="px-4 py-3.5 text-xs text-text-secondary max-w-[220px] truncate">
                  {query.message}
                </td>
                <td className="px-4 py-3.5 text-xs text-text-secondary whitespace-nowrap">
                  {formatDate(query.createdAt)}
                </td>
                <td className="px-4 py-3.5">
                  <RowActionsMenu
                    label={`Actions for query from ${query.name}`}
                    actions={[
                      { label: 'View', icon: <Eye size={14} />, onSelect: () => onView(query) },
                      ...(canDelete
                        ? [{ label: 'Delete', icon: <Trash2 size={14} />, onSelect: () => onDelete(query), danger: true }]
                        : []),
                    ]}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default QueryTable;
