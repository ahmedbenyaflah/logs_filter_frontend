import React, { useState } from 'react';

export default function SearchForm({ onSearch, onClear }) {
  const [sender, setSender] = useState('');
  const [recipient, setRecipient] = useState('');
  const [date, setDate] = useState('');
  const [dateText, setDateText] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [delayThreshold, setDelayThreshold] = useState(''); // min minutes – show logs with delay ≥ this
  const [direction, setDirection] = useState('both'); // 'sent' | 'received' | 'both'
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!sender.trim() && !recipient.trim()) {
      setError('Enter sender or recipient');
      return;
    }
    if (recipient.trim() && !date.trim() && !dateText.trim()) {
      setError('Date is required when searching by recipient');
      return;
    }
    // Date can be used alone (backend filters by date); time range is optional client filter
    const delayMin = delayThreshold.trim() ? parseInt(delayThreshold, 10) : null;
    const dateParam = (dateText && dateText.trim()) ? dateText.trim() : date;
    onSearch({ sender: sender.trim(), recipient: recipient.trim(), date: dateParam, startTime, endTime, direction, delayThreshold: delayMin });
  };

  const handleClear = () => {
    setSender('');
    setRecipient('');
    setDate('');
    setDateText('');
    setStartTime('');
    setEndTime('');
    setDelayThreshold('');
    setDirection('both');
    setError('');
    onClear();
  };

  const toggleDirection = (value) => {
    setDirection((prev) => (prev === value ? 'both' : value));
  };

  return (
    <form className="block" onSubmit={handleSubmit}>
      <div className="flex gap-3 mb-2">
        <label className="flex-1 flex flex-col text-sm text-gray-700">
          Sender (optional)
          <input 
            className="mt-1.5 px-2.5 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500" 
            value={sender} 
            onChange={(e) => setSender(e.target.value)} 
            placeholder="sender@example.com" 
          />
        </label>
        <label className="flex-1 flex flex-col text-sm text-gray-700">
          Recipient (optional, requires date)
          <input 
            className="mt-1.5 px-2.5 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500" 
            value={recipient} 
            onChange={(e) => setRecipient(e.target.value)} 
            placeholder="recipient@example.com" 
          />
        </label>
      </div>

      <div className="flex gap-3 mb-2">
        <label className="flex-1 flex flex-col text-sm text-gray-700">
          Date
          <input 
            type="date" 
            className="mt-1.5 px-2.5 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500" 
            value={date} 
            onChange={(e) => setDate(e.target.value)} 
          />
          <input 
            type="text" 
            className="mt-1 px-2 py-1.5 text-sm border border-gray-200 rounded placeholder-gray-400" 
            placeholder="or 29/01, 29-01" 
            value={dateText} 
            onChange={(e) => setDateText(e.target.value)} 
          />
        </label>
        <div className="flex-1 flex gap-3">
          <label className="flex-1 flex flex-col text-sm text-gray-700">
            Start time (HH:MM:SS)
            <input 
              type="text" 
              className="mt-1.5 px-2.5 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 font-mono text-sm" 
              value={startTime} 
              onChange={(e) => setStartTime(e.target.value)}
              placeholder="00:00:00"
              pattern="^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$"
              title="24-hour format: 00:00:00 to 23:59:59"
            />
          </label>
          <label className="flex-1 flex flex-col text-sm text-gray-700">
            End time (HH:MM:SS)
            <input 
              type="text" 
              className="mt-1.5 px-2.5 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 font-mono text-sm" 
              value={endTime} 
              onChange={(e) => setEndTime(e.target.value)}
              placeholder="23:59:59"
              pattern="^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$"
              title="24-hour format: 00:00:00 to 23:59:59"
            />
          </label>
        </div>
      </div>

      <div className="flex gap-3 mb-2 items-end flex-wrap">
        <label className="flex flex-col text-sm text-gray-700 w-44">
          Delay ≥ (minutes)
          <span className="text-xs text-gray-500 mt-0.5">Success & Error</span>
          <input
            type="number"
            min="0"
            step="1"
            className="mt-1.5 px-2.5 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
            value={delayThreshold}
            onChange={(e) => setDelayThreshold(e.target.value)}
            placeholder="e.g. 5"
          />
        </label>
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
        <button type="submit" className="px-3 py-2 rounded-md border border-blue-600 bg-blue-600 text-white cursor-pointer hover:bg-blue-700">
          Search
        </button>
        <button type="button" className="px-3 py-2 rounded-md border border-gray-300 bg-white cursor-pointer hover:bg-gray-50" onClick={handleClear}>
          Clear
        </button>
      </div>
    </form>
  );
}
