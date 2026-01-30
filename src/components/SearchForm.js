import React, { useState } from 'react';

export default function SearchForm({ onSearch, onClear }) {
  const [sender, setSender] = useState('');
  const [recipient, setRecipient] = useState('');
  const [date, setDate] = useState('');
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
    // If date is provided, at least one of startTime or endTime must be provided
    if (date && !startTime && !endTime) {
      setError('If date is selected, provide at least start time or end time');
      return;
    }
    const delayMin = delayThreshold.trim() ? parseInt(delayThreshold, 10) : null;
    onSearch({ sender: sender.trim(), recipient: recipient.trim(), date, startTime, endTime, direction, delayThreshold: delayMin });
  };

  const handleClear = () => {
    setSender('');
    setRecipient('');
    setDate('');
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
          Sender
          <input 
            className="mt-1.5 px-2.5 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500" 
            value={sender} 
            onChange={(e) => setSender(e.target.value)} 
            placeholder="sender@example.com" 
          />
        </label>
        <label className="flex-1 flex flex-col text-sm text-gray-700">
          Recipient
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
        </label>
        <div className="flex-1 flex gap-3">
          <label className="flex-1 flex flex-col text-sm text-gray-700">
            Start time
            <input 
              type="time" 
              className="mt-1.5 px-2.5 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500" 
              value={startTime} 
              onChange={(e) => setStartTime(e.target.value)} 
            />
          </label>
          <label className="flex-1 flex flex-col text-sm text-gray-700">
            End time
            <input 
              type="time" 
              className="mt-1.5 px-2.5 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500" 
              value={endTime} 
              onChange={(e) => setEndTime(e.target.value)} 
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
