import React from 'react';

export default function ResultsList({ items, onSelect, selectedId }) {
  const count = items?.length ?? 0;
  if (!items || items.length === 0) {
    return (
      <div className="border border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col">
        <div className="px-3 py-2 border-b border-gray-100 text-sm text-gray-600">0 log(s) displayed</div>
        <div className="text-gray-500 flex-1 flex items-center justify-center text-sm">No results found</div>
      </div>
    );
  }

  return (
    <aside className="bg-white border border-gray-200 rounded-lg overflow-hidden flex flex-col max-h-[60vh]">
      <div className="px-3 py-2 border-b border-gray-100 text-sm text-gray-600 shrink-0">
        {count.toLocaleString()} log(s) displayed
      </div>
      <div className="p-2 overflow-auto flex-1">
        {items.map((log) => {
          const isRejectedOrError = log.status === 'Rejected' || log.status === 'Error';
          const isSelected = selectedId === log.id;

          return (
            <div
              key={log.id}
              className={`p-2.5 rounded-md cursor-pointer border mb-2 transition-colors ${
                isSelected
                  ? 'shadow-[0_0_0_2px_rgba(11,116,255,0.12)] border-blue-200 bg-blue-50'
                  : isRejectedOrError
                    ? 'border-red-200 bg-red-50/80 hover:bg-red-100'
                    : 'border-transparent hover:bg-gray-50'
              }`}
              onClick={() => onSelect(log)}
              role="button"
              tabIndex={0}
            >
          <div className="flex justify-between gap-2 mb-1.5">
            <div className="text-sm"><strong>From:</strong> {log.sender}</div>
            <div className="text-sm"><strong>To:</strong> {log.recipient}</div>
          </div>
          <div className={`flex items-center gap-2 text-sm ${
            isRejectedOrError ? 'text-red-800' : 'text-gray-500'
          }`}>
            <div className="flex-1">
              {log.date ? new Date(log.date).toLocaleString() : (log.sourceFile || '')}
            </div>
            <div
              className={`px-2 py-1 rounded-full text-xs font-semibold ${
                (log.status === 'Rejected' || log.status === 'Error')
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : log.status === 'Pending'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-green-50 text-green-700 border border-green-200'
              }`}
            >
              {log.status === 'Error' ? 'Rejected' : log.status}
            </div>
            {log.status === 'Error' && log.errorCode && (
              <span className="px-2 py-0.5 rounded text-xs font-mono bg-red-100 text-red-900 border border-red-200" title="SMTP error code">
                {log.errorCode}
              </span>
            )}
            <div className={`capitalize font-semibold ${isRejectedOrError ? 'text-red-900' : ''}`}>
              {log.direction}
            </div>
          </div>
        </div>
          );
        })}
      </div>
    </aside>
  );
}
