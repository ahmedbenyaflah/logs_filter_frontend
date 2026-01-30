# Testing Steps for Email Log Viewer

## Prerequisites
1. Ensure Node.js is installed (version 14 or higher)
2. Navigate to the `frontend` directory

## Installation Steps

### Step 1: Install Dependencies
```bash
cd frontend
npm install
```

This will install:
- React 18.2.0
- React DOM 18.2.0
- React Scripts 5.0.1
- Tailwind CSS 3.4.17
- PostCSS 8.4.47
- Autoprefixer 10.4.20

### Step 2: Start Development Server
```bash
npm start
```

The application will automatically open in your browser at `http://localhost:3000`

## Testing Scenarios

### Test 1: Basic Search by Sender
1. In the "Sender" field, type: `alice`
2. Click the "Search" button
3. **Expected Result**: Should display log with ID '1' (alice@example.com)

### Test 2: Basic Search by Recipient
1. In the "Recipient" field, type: `bob`
2. Click the "Search" button
3. **Expected Result**: Should display log with ID '1' (bob@example.com)

### Test 3: Search by Date (Requires Time)
1. In the "Date" field, select: `2026-01-20`
2. Click the "Search" button
3. **Expected Result**: Should show error "If date is selected, provide at least start time or end time"
4. Now add "Start time": `10:00` or "End time": `11:00`
5. Click "Search" again
6. **Expected Result**: Should display log with ID '1' (dated 2026-01-20 within the time range)

### Test 4: Search by Date + Both Start and End Time
1. In the "Date" field, select: `2026-01-20`
2. In the "Start time" field, enter: `10:00`
3. In the "End time" field, enter: `11:00`
4. Click the "Search" button
5. **Expected Result**: Should display logs that occurred on 2026-01-20 between 10:00 and 11:00 (ID '1' at 10:15)

### Test 4a: Search by Date + Only End Time (00:00 to End Time)
1. In the "Date" field, select: `2026-01-20`
2. In the "End time" field, enter: `05:00` (leave Start time empty)
3. Click the "Search" button
4. **Expected Result**: Should display logs from 00:00:00 to 05:00:00 on 2026-01-20 (none in mock data, so no results)

### Test 4b: Search by Date + Only Start Time (Start Time to 23:59:59)
1. In the "Date" field, select: `2026-01-20`
2. In the "Start time" field, enter: `10:00` (leave End time empty)
3. Click the "Search" button
4. **Expected Result**: Should display logs from 10:00:00 to 23:59:59 on 2026-01-20 (ID '1' at 10:15)

### Test 5: Search by Direction - Sent
1. Check the "Sent" checkbox
2. Click the "Search" button
3. **Expected Result**: Should display only logs with direction "Sent" (IDs: 1, 3, 4, 6, 8)

### Test 6: Search by Direction - Received
1. Check the "Received" checkbox
2. Click the "Search" button
3. **Expected Result**: Should display only logs with direction "Received" (IDs: 2, 5, 7)

### Test 7: Combined Search (Sender + Date)
1. In the "Sender" field, type: `alice`
2. In the "Date" field, select: `2026-01-20`
3. Click the "Search" button
4. **Expected Result**: Should display log with ID '1' (alice@example.com sent on 2026-01-20)
5. **Note**: If no results appear, try typing the full email `alice@example.com` in the Sender field

### Test 8: Combined Search (Recipient + Date + Time Range)
1. In the "Recipient" field, type: `alice`
2. In the "Date" field, select: `2026-01-21`
3. In the "Start time" field, enter: `14:00`
4. In the "End time" field, enter: `15:00`
5. Click the "Search" button
6. **Expected Result**: Should display log with ID '2' (carol@example.org to alice@example.com at 14:30)

### Test 9: View Log Details
1. Perform any search to get results
2. Click on a log item in the results list
3. **Expected Result**: 
   - Right panel should show "Log Details"
   - Should display: From, To, Date, Time Period (startTime - endTime), Server path
   - If status is "Error", should also show error message

### Test 10: Error Log Details
1. Search for logs with sender: `dave`
2. Click on the error log (ID '3')
3. **Expected Result**: 
   - Should show "Error" status
   - Should display error message: "Timeout connecting to downstream server"
   - Error box should be highlighted in red

### Test 11: Clear Form
1. Fill in some search fields
2. Click the "Clear" button
3. **Expected Result**: 
   - All form fields should be cleared
   - Results list should be empty
   - Details panel should show "Select a log to view details"

### Test 12: Validation - Empty Search
1. Leave both "Sender" and "Recipient" fields empty
2. Click the "Search" button
3. **Expected Result**: 
   - Should show error message: "Enter sender or recipient"
   - No results should be displayed

### Test 12a: Validation - Date Without Time
1. Fill in "Sender" field with: `alice`
2. Select a "Date" (e.g., `2026-01-20`)
3. Leave both "Start time" and "End time" empty
4. Click the "Search" button
5. **Expected Result**: 
   - Should show error message: "If date is selected, provide at least start time or end time"
   - No results should be displayed

### Test 13: Time Period Display
1. Search for any log and select it
2. Check the "Time Period" field in details
3. **Expected Result**: Should display format like "10:15:00 - 10:17:00" (startTime - endTime)

### Test 14: Multiple Results Selection
1. Search without filters (or with broad criteria like direction "Sent")
2. Click on different log items
3. **Expected Result**: 
   - Selected log should be highlighted
   - Details panel should update to show the selected log's information

### Test 15: No Results Found
1. Search with criteria that matches no logs (e.g., sender: `nonexistent@example.com`)
2. Click the "Search" button
3. **Expected Result**: Should display "No results found" message

## Performance Testing

### Test 16: Single Page Layout
1. Open browser DevTools (F12)
2. Check Network tab
3. Navigate through the application
4. **Expected Result**: 
   - No page reloads should occur
   - All interactions should be client-side only
   - Single page application behavior

### Test 17: Responsive Design
1. Resize browser window to mobile size (< 800px width)
2. **Expected Result**: 
   - Layout should stack vertically
   - Results and details panels should be in a single column
   - All elements should remain usable

## Browser Compatibility
Test in the following browsers:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Common Issues and Solutions

### Issue: Tailwind styles not applying
**Solution**: 
1. Stop the dev server (Ctrl+C)
2. Delete `node_modules` folder
3. Run `npm install` again
4. Restart with `npm start`

### Issue: Port 3000 already in use
**Solution**: 
- The app will automatically try port 3001
- Or manually set port: `PORT=3001 npm start`

### Issue: Build errors
**Solution**: 
1. Check Node.js version: `node --version` (should be 14+)
2. Clear npm cache: `npm cache clean --force`
3. Delete `node_modules` and `package-lock.json`
4. Run `npm install` again

## Expected Mock Data
The application includes 8 mock email logs with:
- Various senders and recipients
- Mix of "Sent" and "Received" directions
- Dates from 2026-01-20 to 2026-01-25
- Mix of "Success" and "Error" statuses
- Time periods (startTime - endTime) instead of duration
- Server paths as arrays
- Error messages for failed logs

## Notes
- All filtering is done client-side
- No backend API required
- Data is static mock data
- Single page application for optimal performance
- Uses Tailwind CSS for styling
