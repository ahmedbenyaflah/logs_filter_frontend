import React from 'react';
import { getErrorExplanation } from '../data/errorCodes';

function parseSuccessIndicators(dequeuerLine) {
  if (!dequeuerLine || typeof dequeuerLine !== 'string') return [];
  const indicators = [];
  const line = dequeuerLine;
  if (line.includes('delivered:')) {
    const m = line.match(/delivered:\s*(.+?)(?:\s*$|,|;)/i);
    indicators.push({ type: 'delivered', text: m ? m[1].trim() : 'Delivered', raw: line });
  }
  if (line.includes('relayed:') && line.includes('relayed via')) {
    const m = line.match(/relayed via\s+([^\s,;]+)/i);
    indicators.push({ type: 'relayed', text: m ? `Relayed via ${m[1]}` : 'Relayed', raw: line });
  }
  if (line.includes('got:250') && /got:250\s+2\.0\.0\s+OK/i.test(line)) {
    indicators.push({ type: 'got250', text: 'got:250 2.0.0 OK', raw: line });
  }
  if (indicators.length === 0 && (line.includes('delivered') || line.includes('relayed'))) {
    indicators.push({ type: 'success', text: 'Delivery/relay confirmed', raw: line });
  }
  return indicators;
}

function parseRejectionDetails(log) {
  if (!log) return {};

  const rawLine = log.errorLine || '';
  const message = log.errorMessage || '';

  // Extract provider/domain inside SMTP(...), e.g. SMTP(gmail.com)
  let provider = null;
  const smtpMatch = rawLine.match(/SMTP\(([^)]+)\)/i);
  if (smtpMatch && smtpMatch[1]) {
    provider = smtpMatch[1];
  }

  // Prefer explicit errorCode from backend; otherwise try to derive from message (e.g. 550)
  let derivedErrorCode = log.errorCode || null;
  if (!derivedErrorCode && message) {
    const codeMatch = message.match(/\b([45]\d{2})\b/);
    if (codeMatch && codeMatch[1]) {
      derivedErrorCode = codeMatch[1];
    }
  }

  // Find first URL (typically the suggested solution from provider, e.g. Google support link)
  let supportUrl = null;
  if (message) {
    const urlMatch = message.match(/https?:\/\/\S+/);
    if (urlMatch && urlMatch[0]) {
      supportUrl = urlMatch[0];
    }
  }

  // Show the human‑readable message once, without the URL suffix
  const cleanMessage = supportUrl ? message.replace(supportUrl, '').trim() : message;

  return {
    provider,
    errorCode: derivedErrorCode,
    supportUrl,
    cleanMessage,
  };
}

export default function DetailsPanel({ log }) {
  if (!log) {
    return (
      <section className="bg-white border border-gray-200 p-3 rounded-lg min-h-[120px] flex items-center justify-center text-gray-500">
        <div>Select a log to view details</div>
      </section>
    );
  }

  const isRejected = log.status === 'Rejected' || log.status === 'Error';
  const errorExplanation = isRejected && log.errorCode ? getErrorExplanation(log.errorCode) : null;

  const {
    provider: rejectionProvider,
    errorCode: derivedErrorCode,
    supportUrl: rejectionSupportUrl,
    cleanMessage: rejectionMessage,
  } = isRejected ? parseRejectionDetails(log) : {};
  const effectiveErrorCode = log.errorCode || derivedErrorCode;

  const dequeuerLine = log.dequeuer_line ?? log.dequeuerLine;
  const queueId = log.queue_id ?? log.queueId;
  const deliveryId = log.delivery_id ?? log.deliveryId;
  const mappedServers = log.mapped_server_folder ?? log.mappedServerFolder;
  const successLogLines = log.success_log_lines ?? log.successLogLines ?? [];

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
      {(queueId != null && queueId !== '') && (
        <div className="mb-2 text-sm">
          <strong>Queue ID (FES):</strong>
          <span className="ml-1 font-mono text-gray-900">{queueId}</span>
        </div>
      )}
      {(deliveryId != null && deliveryId !== '') && (
        <div className="mb-2 text-sm">
          <strong>Delivery ID:</strong>
          <span className="ml-1 font-mono text-gray-900">{deliveryId}</span>
        </div>
      )}
      {dequeuerLine && (
        <div className="mb-2 text-sm">
          <strong>DEQUEUER line (FES server):</strong>
          <pre className="mt-1 p-2 bg-gray-50 border border-gray-200 rounded text-xs overflow-x-auto font-mono whitespace-pre-wrap break-all">
            {dequeuerLine}
          </pre>
        </div>
      )}
      {mappedServers && (
        <div className="mb-2 text-sm">
          <strong>Mapped servers:</strong>
          <div className="mt-1 text-gray-900 font-mono text-xs">{mappedServers}</div>
        </div>
      )}
      {(log.status === 'Success' || log.status === 'Pending') && (() => {
        const fromDequeuer = parseSuccessIndicators(dequeuerLine);
        const confirmationLogs = log.deliveryConfirmationLogs ?? [];
        const fromMapped = Array.isArray(successLogLines)
          ? successLogLines.map((line) => (typeof line === 'string' ? { line, lineText: line } : line))
          : [];
        const allIndicators = [
          ...fromDequeuer.map((i) => ({ ...i, source: 'FES', label: 'FES server' })),
          ...fromMapped.map((c) => ({
            type: 'confirmation',
            text: c.line || c.lineText || 'Delivery confirmed',
            raw: c.line || c.lineText || '',
            source: mappedServers || 'Mapped server',
            label: 'Mapped server',
          })),
          ...confirmationLogs.map((c) => {
            const x = typeof c === 'string' ? { line: c, lineText: c } : c;
            return {
              type: 'confirmation',
              text: x.line || x.lineText || 'Delivery confirmed',
              raw: x.line || x.lineText || '',
              source: x.serverFolder || mappedServers || '',
              label: 'Mapped server',
            };
          }),
        ];
        if (allIndicators.length === 0 && dequeuerLine) {
          allIndicators.push({
            type: 'dequeuer',
            text: dequeuerLine,
            raw: dequeuerLine,
            source: [log.server, log.sourceFile].filter(Boolean).join(' / ') || 'FES',
            label: 'FES server',
          });
        }
        return allIndicators.length > 0 ? (
          <div className="mb-2 text-sm">
            <strong>Success indicators {fromMapped.length ? '(mapped server)' : ''}:</strong>
            <div className="mt-1.5 space-y-2">
              {allIndicators.map((ind, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded border ${
                    log.status === 'Pending'
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-green-50 border-green-200'
                  }`}
                >
                  {ind.label && (
                    <div className="text-xs font-medium text-gray-600 mb-1">{ind.label}</div>
                  )}
                  <div className={`font-medium text-xs ${log.status === 'Pending' ? 'text-amber-800' : 'text-green-800'}`}>
                    {ind.text}
                  </div>
                  {ind.source && ind.source !== ind.label && (
                    <div className={`mt-1 text-xs ${log.status === 'Pending' ? 'text-amber-700' : 'text-green-700'}`}>
                      <strong>Source:</strong> {ind.source}
                    </div>
                  )}
                  {(ind.type === 'confirmation' && ind.raw) && (
                    <pre className="mt-1 p-1.5 bg-white/60 border border-green-100 rounded text-xs overflow-x-auto font-mono whitespace-pre-wrap break-all">
                      {ind.raw}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : log.status === 'Pending' ? (
          <div className="mb-2 text-sm p-2 bg-amber-50 border border-amber-200 rounded">
            <strong className="text-amber-800">Pending</strong>
            <p className="text-amber-800 text-xs mt-1">Delivery not yet confirmed in mapped server logs.</p>
          </div>
        ) : null;
      })()}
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
      {isRejected && (
        <div className="bg-red-50 border border-red-200 p-2 rounded-md space-y-2">
          <div>
            <strong className="text-sm">Rejected</strong>
            {effectiveErrorCode && (
              <span className="ml-2 font-mono text-sm bg-red-100 px-1.5 py-0.5 rounded">
                {effectiveErrorCode}
              </span>
            )}
          </div>
          <div className="text-red-900 text-sm">
            {rejectionMessage || log.errorMessage}
          </div>
          {rejectionProvider && (
            <div className="text-red-900 text-sm">
              <strong>SMTP domain:</strong> {rejectionProvider}
            </div>
          )}
          {rejectionSupportUrl && (
            <div className="text-sm">
              <strong>Suggested solution:</strong>{' '}
              <a
                href={rejectionSupportUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-700 underline break-all"
              >
                {rejectionSupportUrl}
              </a>
            </div>
          )}
          {/* Only show the raw error line when we don't already have a structured message + support URL */}
          {log.errorLine && !rejectionSupportUrl && (
            <pre className="mt-1 p-2 bg-white border border-red-200 rounded text-xs overflow-x-auto font-mono whitespace-pre-wrap break-all">
              {log.errorLine}
            </pre>
          )}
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
