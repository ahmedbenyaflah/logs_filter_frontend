import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchForm from './SearchForm';
import ResultsList from './ResultsList';
import DetailsPanel from './DetailsPanel';
import { useAuth } from '../context/AuthContext';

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
  if (!t || !t.trim()) return null;
  const parts = t.trim().split(':').map((p) => parseInt(p, 10));
  const h = parts[0] || 0;
  const m = parts[1] || 0;
  const s = parts[2] || 0;
  if (h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s > 59) return null;
  return h * 3600 + m * 60 + s;
}

export default function SearchPage() {
  const [results, setResults] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stages, setStages] = useState([]);
  const { token, email, logout } = useAuth();
  const navigate = useNavigate();

  const applyClientFilters = (logs, filters) => {
    if (!logs || !logs.length) return [];
    const { date, direction, startTime, endTime, delayThreshold } = filters;
    const dateNorm = normalizeDate(date);
    const startSec = parseTimeToSeconds(startTime);
    const endSec = parseTimeToSeconds(endTime);
    const hasTimeFilter = startTime || endTime;

    // Calculate next day for cross-day searches
    let nextDateNorm = null;
    if (dateNorm && endSec !== null && endSec >= 23 * 3600 + 30 * 60) { // 23:30 or later
      try {
        const dateObj = new Date(dateNorm + 'T00:00:00');
        dateObj.setDate(dateObj.getDate() + 1);
        const nextYear = dateObj.getFullYear();
        const nextMonth = String(dateObj.getMonth() + 1).padStart(2, '0');
        const nextDay = String(dateObj.getDate()).padStart(2, '0');
        nextDateNorm = `${nextYear}-${nextMonth}-${nextDay}`;
      } catch (e) {
        // If date parsing fails, just don't allow next day
      }
    }

    return logs.filter((log) => {
      if (direction && direction !== 'both' && (log.direction || '').toLowerCase() !== direction.toLowerCase()) return false;

      const logDateObj = new Date(log.date);
      const logYear = logDateObj.getFullYear();
      const logMonth = String(logDateObj.getMonth() + 1).padStart(2, '0');
      const logDay = String(logDateObj.getDate()).padStart(2, '0');
      const logDateStr = `${logYear}-${logMonth}-${logDay}`;

      // Allow logs from the search date OR the next day (for cross-day searches)
      if (dateNorm && logDateStr !== dateNorm && logDateStr !== nextDateNorm) return false;

      if (hasTimeFilter) {
        const logSec = logDateObj.getHours() * 3600 + logDateObj.getMinutes() * 60 + logDateObj.getSeconds();
        const periodStart = startSec !== null ? startSec : 0;
        const periodEnd = endSec !== null ? endSec : 23 * 3600 + 59 * 60 + 59;
        
        // If log is from next day, only allow times from 00:00 to 00:30 (30 minutes after midnight)
        if (logDateStr === nextDateNorm) {
          if (logSec > 30 * 60) return false; // Only allow up to 00:30
        } else {
          // For same-day logs, use normal time range
          if (logSec < periodStart || logSec > periodEnd) return false;
        }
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
    setStages([]);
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
      if (startTime && startTime.trim()) params.set('start_time', startTime.trim());
      if (endTime && endTime.trim()) params.set('end_time', endTime.trim());
      const res = await fetch(`${API_BASE}/api/search?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      if (!res.ok) {
        setResults([]);
        setError(data.error || data.detail || 'Search failed');
        setStages(data.stages || []);
        return;
      }
      const raw = Array.isArray(data.results) ? data.results : [];
      const filtered = applyClientFilters(raw, { date, direction, startTime, endTime, delayThreshold });
      setResults(filtered);
      setStages(Array.isArray(data.stages) ? data.stages : []);
      if (data.error) setError(data.error);
      else if (raw.length > 0 && filtered.length === 0) setError(`Backend found ${raw.length} log(s); none match your filters.`);
      else setError(null);
    } catch (err) {
      setResults([]);
      setError(err.message || 'Cannot reach server. Is the backend running?');
      setStages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setResults([]);
    setSelectedLog(null);
    setError(null);
    setStages([]);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/50 to-white w-full">
      <header className="bg-white border-b border-orange-100 shadow-sm w-full">
        <div className="w-full px-3 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logo.png"
              alt=""
              className="h-10 w-10 object-contain"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div>
              <h1 className="text-xl font-bold">
                <span className="text-orange-600">ORANGE</span>{' '}
                <span className="text-gray-800">Email Log Viewer</span>
              </h1>
              <p className="text-gray-500 text-sm mt-0.5">Search and inspect email delivery logs</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">{email}</span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm rounded-lg border border-orange-200 text-orange-600 hover:bg-orange-50 transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="w-full my-6 px-3 font-sans text-gray-900">
        <section className="bg-white border border-orange-100 p-4 rounded-xl shadow-sm mb-4 mx-4">
          <SearchForm onSearch={handleSearch} onClear={handleClear} />
          {loading && <div className="text-sm text-orange-600 mt-2">Searching logs…</div>}
          {stages.length > 0 && !loading && (
            <div className="text-sm text-gray-600 mt-2 flex flex-wrap gap-2">
              <span className="font-medium">Stages:</span>
              {stages.map((s, i) => (
                <span key={i} className="px-2 py-0.5 bg-orange-50 text-orange-700 rounded">{s}</span>
              ))}
            </div>
          )}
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
    </div>
  );
}
