import React, { useState } from 'react';
import { MAX_TIME_RANGE_HOURS } from '../config';
import ClockTimePicker from './ClockTimePicker';

export default function SearchForm({ onSearch, onClear }) {
  const [sender, setSender] = useState('');
  const [recipient, setRecipient] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [direction, setDirection] = useState('both'); // 'sent' | 'received' | 'both'
  const [error, setError] = useState('');
  const MAX_TIME_RANGE_MINUTES = MAX_TIME_RANGE_HOURS * 60;
  const parseTimeToMinutes = (t) => {
    if (!t || !t.trim()) return null;
    // Remove milliseconds if present
    const withoutMs = t.trim().split('.')[0];
    const raw = withoutMs.split(':');
    const h = parseInt(raw[0], 10);
    const m = raw.length >= 2 && raw[1].trim() !== '' ? parseInt(raw[1], 10) : 0;
    const s = raw.length >= 3 && raw[2].trim() !== '' ? parseInt(raw[2], 10) : 0;
    if (Number.isNaN(h) || h < 0 || h > 23) return null;
    const mn = Number.isNaN(m) ? 0 : Math.max(0, Math.min(59, m));
    const sn = Number.isNaN(s) ? 0 : Math.max(0, Math.min(59, s));
    return h * 60 + mn;
  };
  /** Normalize time to HH:MM:SS for API. Hour-only → minutes and seconds default to 00 (e.g. 9 → 09:00:00). Strips milliseconds. */
  const toHHMMSS = (t) => {
    if (!t || !t.trim()) return '';
    // Remove milliseconds if present (e.g., "23:59:59.918" -> "23:59:59")
    const withoutMs = t.trim().split('.')[0];
    const parts = withoutMs.split(':');
    const h = (parts[0] ?? '00').toString().padStart(2, '0');
    const m = (parts.length >= 2 && String(parts[1]).trim() !== '' ? parts[1] : '00').toString().padStart(2, '0');
    const s = (parts.length >= 3 && String(parts[2]).trim() !== '' ? parts[2] : '00').toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!sender.trim() && !recipient.trim()) {
      setError('Enter sender or recipient');
      return;
    }
    if (!date.trim()) {
      setError('Please select a date');
      return;
    }
    if (!startTime.trim()) {
      setError('Please select start time');
      return;
    }
    if (!endTime.trim()) {
      setError('Please select end time');
      return;
    }
    const startMin = parseTimeToMinutes(startTime);
    const endMin = parseTimeToMinutes(endTime);
    if (startMin == null || endMin == null) {
      setError('Invalid time');
      return;
    }
    if (startMin > endMin) {
      setError('Start time must be before end time');
      return;
    }
    const diffMin = endMin - startMin;
    if (diffMin > MAX_TIME_RANGE_MINUTES) {
      setError(`Time range cannot exceed ${MAX_TIME_RANGE_HOURS} hours. Yours is ${Math.floor(diffMin / 60)}h ${diffMin % 60}m.`);
      return;
    }
    onSearch({ sender: sender.trim(), recipient: recipient.trim(), date: date.trim(), startTime: toHHMMSS(startTime), endTime: toHHMMSS(endTime), direction });
  };

  const handleClear = () => {
    setSender('');
    setRecipient('');
    setDate('');
    setStartTime('');
    setEndTime('');
    setDirection('both');
    setError('');
    onClear();
  };

  const toggleDirection = (value) => {
    setDirection((prev) => (prev === value ? 'both' : value));
  };

  const inputClass = 'mt-1 h-[2.5rem] min-h-[2.5rem] px-3 rounded-xl border-2 border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 text-base leading-none box-border';

  return (
    <form className="block" onSubmit={handleSubmit}>
      <div className="flex gap-3 mb-2">
        <label className="flex-1 flex flex-col text-sm text-gray-700">
          Sender (optional)
          <input 
            className={inputClass}
            value={sender} 
            onChange={(e) => setSender(e.target.value)} 
            placeholder="sender@example.com" 
          />
        </label>
        <label className="flex-1 flex flex-col text-sm text-gray-700">
          Recipient (optional, requires date)
          <input 
            className={inputClass}
            value={recipient} 
            onChange={(e) => setRecipient(e.target.value)} 
            placeholder="recipient@example.com" 
          />
        </label>
      </div>

      <div className="flex gap-3 mb-2 items-end">
        <label className="flex-1 flex flex-col text-sm text-gray-700 min-w-0">
          <span className="mb-1">Date <span className="text-red-600">*</span></span>
          <input 
            type="date" 
            className={inputClass}
            value={date} 
            onChange={(e) => setDate(e.target.value)} 
          />
        </label>
        <ClockTimePicker
          label="Start time"
          value={startTime}
          onChange={setStartTime}
          id="start-time"
          required
          triggerClassName="h-[2.5rem] min-h-[2.5rem] flex-1 min-w-0 w-full"
          wrapperClassName="flex-1 min-w-0"
        />
        <ClockTimePicker
          label={`End time (≤${MAX_TIME_RANGE_HOURS}h)`}
          value={endTime}
          onChange={setEndTime}
          id="end-time"
          required
          triggerClassName="h-[2.5rem] min-h-[2.5rem] flex-1 min-w-0 w-full"
          wrapperClassName="flex-1 min-w-0"
        />
      </div>
      <div className="flex items-center gap-3 mb-2">
        <div className="text-sm text-gray-700 mr-2">Direction</div>
        <label className="inline-flex gap-1.5 items-center">
          <input 
            type="checkbox" 
            checked={direction === 'sent'} 
            onChange={() => toggleDirection('sent')} 
            className="cursor-pointer"
          /> 
          Sent
        </label>
        <label className="inline-flex gap-1.5 items-center">
          <input 
            type="checkbox" 
            checked={direction === 'received'} 
            onChange={() => toggleDirection('received')} 
            className="cursor-pointer"
          /> 
          Received
        </label>
      </div>

      {error && <div className="text-red-700 text-sm mt-1.5">{error}</div>}

      <div className="flex gap-2 mt-2">
        <button type="submit" className="px-3 py-2 rounded-lg border border-orange-600 bg-orange-600 text-white cursor-pointer hover:bg-orange-700">
          Search
        </button>
        <button type="button" className="px-3 py-2 rounded-lg border border-gray-300 bg-white cursor-pointer hover:bg-gray-50" onClick={handleClear}>
          Clear
        </button>
      </div>
    </form>
  );
}
