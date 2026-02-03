import React, { useState } from 'react';
import SearchForm from './components/SearchForm';
import ResultsList from './components/ResultsList';
import DetailsPanel from './components/DetailsPanel';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function normalizeDate(dateStr) {
  if (!dateStr || !dateStr.trim()) return '';
  const s = dateStr.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}))?$/);
  if (m) {
    const [, d, mon, y] = m;
    const year = y || '2026';
    return `${year}-${String(parseInt(mon, 10)).padStart(2, '0')}-${String(parseInt(d, 10)).padStart(2, '0')}`;
  }
  return s;
}

function parseTimeToSeconds(t) {
  // Parse HH:MM:SS or HH:MM (24-hour format) to seconds
  if (!t || !t.trim()) return null;
  const parts = t.trim().split(':').map((p) => parseInt(p, 10));
  const h = parts[0] || 0;
  const m = parts[1] || 0;
  const s = parts[2] || 0;
  if (h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s > 59) return null;
  return h * 3600 + m * 60 + s;
}

function App() {
  const [results, setResults] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const applyClientFilters = (logs, filters) => {
    if (!logs || !logs.length) return [];
    const { date, direction, startTime, endTime, delayThreshold } = filters;
    const dateNorm = normalizeDate(date);
    const startSec = parseTimeToSeconds(startTime);
    const endSec = parseTimeToSeconds(endTime);
    const hasTimeFilter = startTime || endTime;

    return logs.filter((log) => {
      if (direction && direction !== 'both' && (log.direction || '').toLowerCase() !== direction.toLowerCase()) return false;

      const logDateObj = new Date(log.date);
      const logYear = logDateObj.getFullYear();
      const logMonth = String(logDateObj.getMonth() + 1).padStart(2, '0');
      const logDay = String(logDateObj.getDate()).padStart(2, '0');
      const logDateStr = `${logYear}-${logMonth}-${logDay}`;

      if (dateNorm && logDateStr !== dateNorm) return false;

      if (hasTimeFilter) {
        const logSec = logDateObj.getHours() * 3600 + logDateObj.getMinutes() * 60 + logDateObj.getSeconds();
        const periodStart = startSec !== null ? startSec : 0;
        const periodEnd = endSec !== null ? endSec : 23 * 3600 + 59 * 60 + 59;
        if (logSec < periodStart || logSec > periodEnd) return false;
      }

      if (delayThreshold != null && !isNaN(delayThreshold) && delayThreshold >= 0) {
        if (log.delayMinutes == null || log.delayMinutes < delayThreshold) return false;
      }

      return true;
    });
  };

  const handleSearch = async (filters) => {
    const { sender, recipient, date, direction, startTime, endTime, delayThreshold } = filters;
    setError(null);
    setSelectedLog(null);
    if (!sender && !recipient) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (sender && sender.trim()) params.set('sender', sender.trim());
      if (recipient && recipient.trim()) params.set('recipient', recipient.trim());
      if (date && date.trim()) params.set('date', date.trim());
      const res = await fetch(`${API_BASE}/api/search?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setResults([]);
        setError(data.error || data.detail || 'Search failed');
        return;
      }
      const raw = Array.isArray(data.results) ? data.results : [];
      const filtered = applyClientFilters(raw, { date, direction, startTime, endTime, delayThreshold });
      setResults(filtered);
      if (data.error) setError(data.error);
      else if (raw.length > 0 && filtered.length === 0) setError(`Backend found ${raw.length} log(s); none match your time/date/delay filters. Try widening the time range or clearing Start/End time.`);
      else setError(null);
    } catch (err) {
      setResults([]);
      setError(err.message || 'Cannot reach server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setResults([]);
    setSelectedLog(null);
    setError(null);
  };

  return (
    <div className="max-w-[1100px] mx-auto my-6 px-4 font-sans text-gray-900">
      <header className="mb-3">
        <h1 className="text-xl font-semibold mb-1">Email Log Viewer</h1>
        <p className="text-gray-500 text-sm mb-3">Search and inspect email delivery logs</p>
      </header>

      <section className="bg-white border border-gray-200 p-3 rounded-lg mb-4">
        <SearchForm onSearch={handleSearch} onClear={handleClear} />
        {loading && <div className="text-sm text-gray-500 mt-2">Searching logs…</div>}
        {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
      </section>

      <main className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        <ResultsList
          items={results}
          onSelect={(log) => setSelectedLog(log)}
          selectedId={selectedLog ? selectedLog.id : null}
        />
        <DetailsPanel log={selectedLog} />
      </main>
    </div>
  );
}

export default App;
