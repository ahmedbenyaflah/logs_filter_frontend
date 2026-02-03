import React from 'react';
import { getErrorExplanation } from '../data/errorCodes';

export default function DetailsPanel({ log }) {
  if (!log) {
    return (
      <section className="bg-white border border-gray-200 p-3 rounded-lg min-h-[120px] flex items-center justify-center text-gray-500">
        <div>Select a log to view details</div>
      </section>
    );
  }

  const errorExplanation = log.status === 'Error' && log.errorCode ? getErrorExplanation(log.errorCode) : null;

  return (
    <section className="bg-white border border-gray-200 p-3 rounded-lg min-h-[120px]">
      <h2 className="text-lg font-semibold mb-2">Log Details</h2>
      <div className="mb-2 text-sm">
        <strong>From:</strong> {log.sender}
      </div>
      <div className="mb-2 text-sm">
        <strong>To:</strong> {log.recipient}
      </div>
      {log.date && (
        <div className="mb-2 text-sm">
          <strong>Date:</strong> {new Date(log.date).toLocaleString()}
        </div>
      )}
      {log.dequeuerLine && (
        <div className="mb-2 text-sm">
          <strong>DEQUEUER line:</strong>
          <pre className="mt-1 p-2 bg-gray-50 border border-gray-200 rounded text-xs overflow-x-auto font-mono whitespace-pre-wrap break-all">
            {log.dequeuerLine}
          </pre>
        </div>
      )}
      {(log.server || log.sourceFile) && (
        <div className="mb-2 text-sm">
          <strong>Source:</strong> {[log.server, log.sourceFile].filter(Boolean).join(' / ')}
        </div>
      )}
      {log.delayMinutes != null && log.delayMinutes > 0 && (
        <div className="mb-2 text-sm">
          <strong>Delay:</strong> {log.delayMinutes} {log.delayMinutes === 1 ? 'minute' : 'minutes'}
        </div>
      )}
      {(log.startTime || log.endTime) && (
        <div className="mb-2 text-sm">
          <strong>Time period:</strong> {log.startTime || '—'} – {log.endTime || '—'}
        </div>
      )}
      {log.serverPath && log.serverPath.length > 0 && (
        <div className="mb-2 text-sm">
          <strong>Server path:</strong>
          <div className="text-gray-900 mt-1.5">{log.serverPath.join(' → ')}</div>
        </div>
      )}
      {log.status === 'Error' && (
        <div className="bg-red-50 border border-red-200 p-2 rounded-md space-y-2">
          <div>
            <strong className="text-sm">Error</strong>
            {log.errorCode && (
              <span className="ml-2 font-mono text-sm bg-red-100 px-1.5 py-0.5 rounded">{log.errorCode}</span>
            )}
          </div>
          <div className="text-red-900 text-sm">{log.errorMessage}</div>
          {errorExplanation && (
            <div className="pt-2 border-t border-red-200 text-sm">
              <strong className="text-red-800">What it means:</strong>
              <p className="text-red-900 mt-1">{errorExplanation.meaning}</p>
              <p className="text-red-800 mt-1.5"><strong>Suggested action:</strong> {errorExplanation.action}</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
