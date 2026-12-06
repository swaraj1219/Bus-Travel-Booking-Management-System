'use strict';

const API = '/api/v1/bus-bookings';
const page = document.body.dataset.page;
const form = document.getElementById('bookingForm');
const tableBody = document.getElementById('bookingTable');
let knownLocations = [];
let currentBookings = [];
let pendingDeleteId = null;

const $ = id => document.getElementById(id);
const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
};

function showMessage(targetId, message, type = 'success') {
  const box = $(targetId);
  box.textContent = message;
  box.className = `inline-message ${type}`;
  box.hidden = false;
}
function clearMessage(targetId) {
  const box = $(targetId);
  box.hidden = true;
  box.textContent = '';
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const raw = await response.text();
  let data; try { data = JSON.parse(raw); } catch (_) { data = raw; }
  if (!response.ok) throw new Error(typeof data === 'string' ? data || `Request failed (${response.status})` : data?.message || data?.detail || data?.error || `Request failed (${response.status})`);
  return raw ? data : null;
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value || 0));
}
function safeText(value) { return value == null ? '' : String(value); }

function updateStats(bookings) {
  $('totalBookings').textContent = bookings.length;
  $('upcomingBookings').textContent = bookings.filter(b => b.travelDate >= todayISO()).length;
  $('uniquePassengers').textContent = new Set(bookings.map(b => (b.passengerName || '').trim().toLowerCase()).filter(Boolean)).size;
  $('totalRevenue').textContent = formatMoney(bookings.reduce((sum, b) => sum + Number(b.ticketFare || 0), 0));
}

function makeCell(row, value, className = '') {
  const cell = row.insertCell();
  cell.textContent = safeText(value);
  if (className) cell.className = className;
  return cell;
}

function renderBookings(bookings) {
  currentBookings = Array.isArray(bookings) ? bookings : [];
  if ($('totalBookings')) updateStats(currentBookings);
  applyQuickSearch();
}

function renderRows(bookings) {
  tableBody.replaceChildren();
  $('resultCount').textContent = `${bookings.length} record${bookings.length === 1 ? '' : 's'}`;
  if (!bookings.length) {
    const row = tableBody.insertRow();
    const cell = row.insertCell();
    cell.colSpan = page === "manage" ? 7 : 6;
    cell.className = 'empty-state';
    cell.textContent = 'No booking records match this view.';
    return;
  }
  bookings.forEach(booking => {
    const row = tableBody.insertRow();
    makeCell(row, `#${booking.bookingId}`, 'booking-id');
    makeCell(row, booking.passengerName, 'passenger-cell');
    makeCell(row, `${booking.source} → ${booking.destination}`, 'route-cell');
    makeCell(row, booking.travelDate, 'date-cell');
    makeCell(row, booking.seatNumber);
    makeCell(row, formatMoney(booking.ticketFare), 'fare-cell');
    if (page !== "manage") return;
    const actions = row.insertCell();
    actions.className = 'action-cell';
    const edit = document.createElement('button');
    edit.type = 'button'; edit.className = 'mini-btn edit-btn'; edit.textContent = 'Edit';
    edit.addEventListener('click', () => location.href = `/edit.html?id=${encodeURIComponent(booking.bookingId)}`);
    const cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'mini-btn delete-btn'; cancel.textContent = 'Cancel';
    cancel.addEventListener('click', () => askCancel(booking));
    actions.append(edit, cancel);
  });
}

function applyQuickSearch() {
  const query = $('quickSearch').value.trim().toLowerCase();
  const filtered = !query ? currentBookings : currentBookings.filter(b =>
    [b.bookingId, b.passengerName, b.busNumber, b.source, b.destination, b.travelDate, b.seatNumber]
      .some(value => safeText(value).toLowerCase().includes(query))
  );
  renderRows(filtered);
}

async function loadBookings(url = API, message = '') {
  clearMessage('tableMessage');
  try {
    const bookings = await apiRequest(url);
    renderBookings(bookings);
    if (message) showMessage('tableMessage', message, 'success');
  } catch (error) {
    showMessage('tableMessage', error.message || 'Unable to load booking records.', 'error');
    tableBody.replaceChildren();
    const row = tableBody.insertRow();
    const cell = row.insertCell(); cell.colSpan = page === "manage" ? 7 : 6; cell.className = 'empty-state'; cell.textContent = 'Could not load records. Check the server connection.';
    $('resultCount').textContent = 'Unavailable';
  }
}

function getFormData() {
  return {
    passengerName: $('passengerName').value.trim(),
    busNumber: $('busNumber').value.trim(),
    source: $('source').value.trim(),
    destination: $('destination').value.trim(),
    travelDate: $('travelDate').value,
    seatNumber: Number($('seatNumber').value),
    ticketFare: Number($('ticketFare').value)
  };
}

function validateBooking(booking) {
  const namePattern = /^[A-Za-z ]+$/;
  const locationPattern = /^[A-Za-z ]+$/;
  if (!booking.busNumber) return 'Enter a bus number.';
  if (!booking.passengerName.trim() || !namePattern.test(booking.passengerName)) return 'Passenger name must contain English letters and spaces only.';
  if (!booking.source.trim() || !booking.destination.trim() || !locationPattern.test(booking.source) || !locationPattern.test(booking.destination)) return 'Source and destination must contain English letters and spaces only.';
  if (booking.source.toLowerCase() === booking.destination.toLowerCase()) return 'Source and destination must be different.';
  if (!booking.travelDate || booking.travelDate < todayISO()) return 'Travel date must be today or a future date.';
  if (!Number.isInteger(booking.seatNumber) || booking.seatNumber < 1 || booking.seatNumber > 50) return 'Seat number must be between 1 and 50.';
  if (!Number.isFinite(booking.ticketFare) || booking.ticketFare < 0.01) return 'Ticket fare must be greater than zero.';
  return '';
}

form?.addEventListener('submit', async event => {
  event.preventDefault();
  clearMessage('formMessage');
  const booking = getFormData();
  const validationError = validateBooking(booking);
  if (validationError) { showMessage('formMessage', validationError, 'warning'); return; }
  const id = $('bookingId').value;
  const button = $('saveButton');
  button.disabled = true; button.textContent = id ? 'Updating…' : 'Saving…';
  try {
    await apiRequest(id ? `${API}/${id}` : API, { method: id ? 'PUT' : 'POST', body: JSON.stringify(booking) });
    if (id) { location.href = '/manage.html?updated=1'; return; }
    resetForm();
    showMessage('formMessage', id ? 'Booking updated successfully.' : 'Booking saved successfully.', 'success');
  } catch (error) {
    showMessage('formMessage', error.message || 'Unable to save this booking.', 'error');
  } finally {
    button.disabled = false;
    button.innerHTML = 'Save booking <span>→</span>';
    if ($('bookingId').value) button.textContent = 'Update booking';
  }
});

function editBooking(booking) {
  clearMessage('formMessage');
  $('bookingId').value = booking.bookingId;
  ['passengerName', 'busNumber', 'source', 'destination', 'travelDate', 'seatNumber', 'ticketFare']
    .forEach(key => $(key).value = booking[key] ?? '');
  $('formHeading').textContent = `Edit booking #${booking.bookingId}`;
  $('saveButton').textContent = 'Update booking';
  $('booking-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetForm() {
  form.reset();
  $('bookingId').value = '';
  $('formHeading').textContent = 'Create a booking';
  $('saveButton').innerHTML = 'Save booking <span>→</span>';
  $('travelDate').min = todayISO();
  clearMessage('formMessage');
  document.querySelectorAll('.field input.invalid').forEach(input => input.classList.remove('invalid'));
}
$('resetButton')?.addEventListener('click', resetForm);
$('showAll')?.addEventListener('click', () => { $('quickSearch').value = ''; loadBookings(); });
$('quickSearch')?.addEventListener('input', applyQuickSearch);

function askCancel(booking) {
  const id = booking.bookingId;
  pendingDeleteId = id;
  $('confirmText').textContent = `Booking #${id} — ${booking.passengerName}, ${booking.source} to ${booking.destination}, ${booking.travelDate}, seat ${booking.seatNumber}. This cannot be undone.`;
  $('confirmDialog').showModal();
}
$('confirmCancel')?.addEventListener('click', async event => {
  event.preventDefault();
  if (pendingDeleteId == null) return;
  const id = pendingDeleteId;
  $('confirmDialog').close();
  pendingDeleteId = null;
  try {
    await apiRequest(`${API}/${id}`, { method: 'DELETE' });
    await loadBookings();
    showMessage('tableMessage', `Booking #${id} cancelled successfully.`, 'success');
  } catch (error) { showMessage('tableMessage', error.message || 'Unable to cancel booking.', 'error'); }
});

function runReport(kind) {
  let url;
  if (kind === 'route') {
    const source = $('reportSource').value.trim();
    const dest = $('reportDest').value.trim();
    if (!source || !dest) return showMessage('reportMessage', 'Enter both source and destination to run this report.', 'warning');
    if (!/^[A-Za-z ]+$/.test(source) || !/^[A-Za-z ]+$/.test(dest)) return showMessage('reportMessage', 'Route names must contain English letters and spaces only.', 'warning');
    if (source.toLowerCase() === dest.toLowerCase()) return showMessage('reportMessage', 'Report source and destination must be different.', 'warning');
    url = `${API}/route?${new URLSearchParams({ source, dest })}`;
  } else if (kind === 'date') {
    const travelDate = $('reportDate').value;
    if (!travelDate) return showMessage('reportMessage', 'Choose a travel date first.', 'warning');
    url = `${API}/date?${new URLSearchParams({ travelDate })}`;
  } else {
    const passengerName = $('reportPassenger').value.trim();
    if (!passengerName) return showMessage('reportMessage', 'Enter a passenger name first.', 'warning');
    if (!/^[A-Za-z ]+$/.test(passengerName)) return showMessage('reportMessage', 'Passenger name must contain English letters and spaces only.', 'warning');
    url = `${API}/passenger?${new URLSearchParams({ passengerName })}`;
  }
  clearMessage('reportMessage');
  $('quickSearch').value = '';
  loadBookings(url).then(() => {
    if (!$('tableMessage').hidden && $('tableMessage').classList.contains('error')) return;
    showMessage('reportMessage', 'Report results are displayed below.', 'success');
    $('booking-records').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
$('routeReport')?.addEventListener('click', () => runReport('route'));
$('dateReport')?.addEventListener('click', () => runReport('date'));
$('passengerReport')?.addEventListener('click', () => runReport('passenger'));

// Prevent invalid characters as the user types, and sanitize pasted text too.
function attachLettersOnly(input) {
  if (!input) return;
  input.addEventListener('beforeinput', event => {
    if (event.inputType && event.inputType.startsWith('insert') && event.data && /[^A-Za-z ]/.test(event.data)) event.preventDefault();
  });
  input.addEventListener('input', () => {
    const start = input.selectionStart;
    const clean = input.value.replace(/[^A-Za-z ]/g, '');
    if (clean !== input.value) {
      input.value = clean;
      try { input.setSelectionRange(Math.max(0, start - 1), Math.max(0, start - 1)); } catch (_) { /* date/number inputs do not support selection */ }
    }
  });
  input.addEventListener('paste', event => {
    const pasted = (event.clipboardData || window.clipboardData).getData('text');
    if (/[^A-Za-z ]/.test(pasted)) {
      event.preventDefault();
      const clean = pasted.replace(/[^A-Za-z ]/g, '');
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      input.setRangeText(clean, start, end, 'end');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
}
['passengerName', 'source', 'destination', 'reportSource', 'reportDest', 'reportPassenger'].forEach(id => attachLettersOnly($(id)));

// City suggestions are drawn from the locations previously returned by this project's location list.
function attachAutocomplete(inputId, listId) {
  const input = $(inputId), list = $(listId);
  if (!input || !list) return;
  function close() { list.classList.remove('open'); list.replaceChildren(); }
  function render() {
    const query = input.value.trim().toLowerCase();
    list.replaceChildren();
    if (!query) return close();
    const matches = knownLocations.filter(city => city.toLowerCase().startsWith(query) && city.toLowerCase() !== query);
    if (!matches.length) return close();
    matches.forEach(city => {
      const option = document.createElement('button');
      option.type = 'button'; option.className = 'suggestion-item'; option.textContent = city;
      option.setAttribute('role', 'option');
      option.addEventListener('click', () => { input.value = city; close(); });
      list.append(option);
    });
    list.classList.add('open');
  }
  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowDown' && list.firstElementChild) { event.preventDefault(); list.firstElementChild.focus(); }
  });
  document.addEventListener('click', event => { if (!input.contains(event.target) && !list.contains(event.target)) close(); });
}
attachAutocomplete('source', 'sourceSuggestions');
attachAutocomplete('destination', 'destinationSuggestions');
attachAutocomplete('reportSource', 'reportSourceSuggestions');
attachAutocomplete('reportDest', 'reportDestSuggestions');

$('todayLabel').textContent = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date());
$('yearLabel').textContent = new Date().getFullYear();
if ($('travelDate')) $('travelDate').min = todayISO();
if (page === 'index') apiRequest(API).then(updateStats).catch(e => showMessage('dashboardMessage', e.message, 'error'));
if (tableBody) loadBookings(API, new URLSearchParams(location.search).has('updated') ? 'Booking updated successfully.' : '');
if (page === 'edit') {
 const id = new URLSearchParams(location.search).get('id');
 $('saveButton').disabled = true;
 if (!id || !/^\d+$/.test(id)) showMessage('formMessage', 'Select a booking from Manage Bookings first.', 'error');
 else apiRequest(`${API}/${id}`).then(b => { editBooking(b); $('saveButton').disabled = false; }).catch(e => showMessage('formMessage', e.message, 'error'));
}


apiRequest('/api/v1/buses/locations').then(v => { if(Array.isArray(v)) knownLocations=v; }).catch(()=>{});
