import React, { useState } from 'react';
import SearchForm from './components/SearchForm';
import ResultsList from './components/ResultsList';
import DetailsPanel from './components/DetailsPanel';
import { MOCK_LOGS } from './data/mockData';

function App() {
  const [results, setResults] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);

  const handleSearch = (filters) => {
    // simple client-side filtering of static data
    const { sender, recipient, date, direction, startTime, endTime, delayThreshold } = filters;
    const parseTimeToSeconds = (t) => {
      if (!t) return null;
      // Time input format is HH:MM (no seconds)
      const parts = t.split(':').map((p) => parseInt(p, 10));
      const h = parts[0] || 0;
      const m = parts[1] || 0;
      return h * 3600 + m * 60;
    };

    const startSec = parseTimeToSeconds(startTime);
    const endSec = parseTimeToSeconds(endTime);
    const hasTimeFilter = startTime || endTime;
    // this will become grep in the future
    const filtered = MOCK_LOGS.filter((log) => {
      if (sender && !log.sender.toLowerCase().includes(sender.toLowerCase())) return false;
      if (recipient && !log.recipient.toLowerCase().includes(recipient.toLowerCase())) return false;
      if (direction && direction !== 'both' && log.direction.toLowerCase() !== direction.toLowerCase()) return false;

      const logDateObj = new Date(log.date);
      // Use local date/time so filter matches what the user sees in the UI
      const logYear = logDateObj.getFullYear();
      const logMonth = String(logDateObj.getMonth() + 1).padStart(2, '0');
      const logDay = String(logDateObj.getDate()).padStart(2, '0');
      const logDateStr = `${logYear}-${logMonth}-${logDay}`;

      // Date filter: only show logs on the selected date (when date is provided)
      if (date && logDateStr !== date) return false;

      // Time filter: only show logs whose event time falls within the chosen period
      // Applied whenever start or end time is set (with or without date). Compare log's local time to user's local time input.
      if (hasTimeFilter) {
        const logSec = logDateObj.getHours() * 3600 + logDateObj.getMinutes() * 60 + logDateObj.getSeconds();
        const periodStart = startSec !== null ? startSec : 0;
        const periodEnd = endSec !== null ? endSec : 23 * 3600 + 59 * 60 + 59;
        if (logSec < periodStart || logSec > periodEnd) return false;
      }

      // Delay threshold: only show logs with delay ≥ threshold (Success and Error alike)
      if (delayThreshold != null && !isNaN(delayThreshold) && delayThreshold >= 0) {
        if (log.delayMinutes == null || log.delayMinutes < delayThreshold) return false;
      }

      return true;
    });
    setResults(filtered);
    setSelectedLog(null);
  };

  const handleClear = () => {
    setResults([]);
    setSelectedLog(null);
  };

  return (
    <div className="max-w-[1100px] mx-auto my-6 px-4 font-sans text-gray-900">
      <header className="mb-3">
        <h1 className="text-xl font-semibold mb-1">Email Log Viewer</h1>
        <p className="text-gray-500 text-sm mb-3">Search and inspect email delivery logs</p>
      </header>

      <section className="bg-white border border-gray-200 p-3 rounded-lg mb-4">
        <SearchForm onSearch={handleSearch} onClear={handleClear} />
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
