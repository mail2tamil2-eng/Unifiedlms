import { useState } from 'react';
import { useRole } from '../role';
import { Download } from 'lucide-react';
import { Button, DataTable, Pagination } from '@/design-system';
import { MOCK_TRANSACTIONS, MOCK_ACTIONS } from './creditTypes';
import type { Transaction } from './creditTypes';

function TransactionTypeChip({ type }: { type: Transaction['type'] }) {
  const styles: Record<string, string> = {
    'Plan Allocation': 'bg-blue-50 text-blue-700',
    'Top-up': 'bg-green-50 text-green-700',
    'Usage': 'bg-gray-100 text-gray-600',
    'Reversal': 'bg-amber-50 text-amber-700',
  };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[type] ?? 'bg-gray-100 text-gray-600'}`}>
      {type}
    </span>
  );
}

function TransactionTab() {
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const rows = MOCK_TRANSACTIONS.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-3">
      <DataTable
        rows={rows}
        rowKey={r => r.id}
        columns={[
          { key: 'id', header: 'ID', cell: r => <span className="font-mono text-xs text-fg-muted">{r.id}</span> },
          { key: 'date', header: 'Date & Time', cell: r => <span className="text-sm">{r.date}</span> },
          { key: 'type', header: 'Type', cell: r => <TransactionTypeChip type={r.type} /> },
          { key: 'description', header: 'Description' },
          { key: 'credits', header: 'Credits', align: 'right', cell: r => (
            <span className={`font-semibold text-sm ${r.credits > 0 ? 'text-green-700' : 'text-red-600'}`}>
              {r.credits > 0 ? `+${r.credits.toLocaleString()}` : r.credits.toLocaleString()}
            </span>
          )},
          { key: 'balanceAfter', header: 'Balance After', align: 'right', cell: r => (
            <span className="text-sm font-medium text-fg">{r.balanceAfter.toLocaleString()}</span>
          )},
          { key: 'performedBy', header: 'By' },
        ]}
        footer={<Pagination page={page} pageSize={pageSize} total={MOCK_TRANSACTIONS.length} onPageChange={setPage} itemLabel="transactions" />}
      />
    </div>
  );
}

function ActionTab() {
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const rows = MOCK_ACTIONS.slice((page - 1) * pageSize, page * pageSize);

  return (
    <DataTable
      rows={rows}
      rowKey={r => r.id}
      columns={[
        { key: 'date', header: 'Date & Time', cell: r => <span className="text-sm">{r.date}</span> },
        { key: 'action', header: 'Action', cell: r => <span className="font-medium text-sm text-fg">{r.action}</span> },
        { key: 'oldValue', header: 'Old Value', cell: r => <span className="text-sm text-fg-muted">{r.oldValue}</span> },
        { key: 'newValue', header: 'New Value', cell: r => <span className="text-sm text-fg-body">{r.newValue}</span> },
        { key: 'performedBy', header: 'By' },
        { key: 'reason', header: 'Reason / Remarks', cell: r => <span className="text-sm text-fg-muted">{r.reason ?? '—'}</span> },
      ]}
      footer={<Pagination page={page} pageSize={pageSize} total={MOCK_ACTIONS.length} onPageChange={setPage} itemLabel="actions" />}
    />
  );
}

export default function CreditTransactionHistory({ tenantName, currentBalance: tenantBalance, showSummary = true, showTitle = true, showToolbar = true }: { tenantName?: string; currentBalance?: number; showSummary?: boolean; showTitle?: boolean; showToolbar?: boolean }) {
  const [tab, setTab] = useState<'transactions' | 'actions'>('transactions');
  const isOrgAdmin = useRole().role === 'org-admin';
  // History is ordered newest first; its latest closing balance is the current balance.
  const currentBalance = MOCK_TRANSACTIONS[0]?.balanceAfter ?? tenantBalance;

  return (
    <div className="space-y-4">
      {showSummary && <div className="flex flex-wrap items-center justify-between gap-2">
        {tenantName && (
          <p className="text-sm text-fg-muted">Showing history for <span className="font-semibold text-fg">{tenantName}</span></p>
        )}
        {currentBalance !== undefined && (
          <p className="inline-flex flex-wrap items-baseline gap-x-2 rounded-lg bg-primary-soft px-3 py-1.5">
            <span className="text-xs font-medium text-primary-strong">Current Balance</span>
            <span className={`text-base font-bold tabular-nums ${currentBalance <= 0 ? 'text-red-700' : 'text-primary-strong'}`}>
              {currentBalance.toLocaleString()}
              <span className="ml-1 text-xs font-normal text-fg-secondary">credits</span>
            </span>
          </p>
        )}
      </div>}
      {showToolbar && <div className="flex flex-wrap items-center justify-between gap-3">
      {isOrgAdmin ? (showTitle ? <h3 className="text-sm font-semibold text-fg">Transaction History</h3> : <span />) : <div className="flex gap-1 rounded-xl bg-surface-muted p-1 w-fit">
        {(['transactions', 'actions'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-all ${tab === t ? 'bg-white text-fg shadow-sm' : 'text-fg-muted hover:text-fg-body'}`}>
            {t === 'transactions' ? 'Transaction History' : 'Action History'}
          </button>
        ))}
      </div>}
      {!isOrgAdmin && tab === 'transactions' && (
        <Button variant="secondary" size="sm" leftIcon={<Download className="size-3.5" />}>Export CSV</Button>
      )}
      </div>}
      {isOrgAdmin || tab === 'transactions' ? <TransactionTab /> : <ActionTab />}
    </div>
  );
}
