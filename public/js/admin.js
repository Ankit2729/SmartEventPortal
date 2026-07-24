// ---------------------------------------------------------------------------
// admin.js — Admin dashboard: manage events + view all bookings
// ---------------------------------------------------------------------------

let adminEvents = [];
let adminBookings = [];
let editingEventId = null;

document.addEventListener('DOMContentLoaded', () => {
  // Auth + role check
  if (!isLoggedIn()) {
    window.location.href = '/login.html';
    return;
  }
  if (getUserRole() !== 'admin') {
    showToast('Access denied — admin only', 'error');
    window.location.href = '/events.html';
    return;
  }

  loadAdminData();

  // Modal close handlers
  document.getElementById('event-form-modal').addEventListener('click', (e) => {
    if (e.target.id === 'event-form-modal') closeEventForm();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeEventForm();
  });
});

// ---------------------------------------------------------------------------
// Load all admin data
// ---------------------------------------------------------------------------
async function loadAdminData() {
  try {
    const [eventsData, bookingsData] = await Promise.all([
      apiFetch('/events'),
      apiFetch('/bookings'),
    ]);

    adminEvents = eventsData.events || [];
    adminBookings = bookingsData.bookings || [];

    updateStats();
    renderAdminEvents();
    renderAdminBookings();
  } catch (err) {
    showToast('Failed to load admin data: ' + err.message, 'error');
  }
}

// ---------------------------------------------------------------------------
// Update dashboard stats
// ---------------------------------------------------------------------------
function updateStats() {
  const confirmedBookings = adminBookings.filter((b) => b.status === 'confirmed');

  document.getElementById('stat-total-events').textContent = adminEvents.length;
  document.getElementById('stat-total-bookings').textContent = confirmedBookings.length;

  const totalTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
  document.getElementById('stat-total-tickets').textContent = totalTickets;

  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  document.getElementById('stat-total-revenue').textContent = formatPrice(totalRevenue);
}

// ---------------------------------------------------------------------------
// Tab switching
// ---------------------------------------------------------------------------
function switchTab(tab) {
  document.querySelectorAll('.admin-tab').forEach((t) => t.classList.remove('active'));
  document.querySelectorAll('.admin-panel').forEach((p) => p.classList.remove('active'));

  document.querySelector(`[onclick="switchTab('${tab}')"]`).classList.add('active');
  document.getElementById(`panel-${tab}`).classList.add('active');
}

// ---------------------------------------------------------------------------
// Render admin events table
// ---------------------------------------------------------------------------
function renderAdminEvents() {
  const container = document.getElementById('admin-events-list');

  if (adminEvents.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📅</div>
        <h3>No events created yet</h3>
        <p>Click "Create Event" to add your first event</p>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="table-wrapper">
      <table class="table">
        <thead>
          <tr>
            <th>Event</th>
            <th>Category</th>
            <th>Date</th>
            <th>Venue</th>
            <th>Price</th>
            <th>Seats</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${adminEvents
            .map(
              (event) => `
            <tr>
              <td>
                <strong>${event.title}</strong>
              </td>
              <td><span class="badge badge-category">${event.category}</span></td>
              <td style="white-space:nowrap;">${formatDate(event.date)}</td>
              <td>${event.venue}</td>
              <td>${formatPrice(event.price)}</td>
              <td>
                <span style="color: ${event.availableSeats === 0 ? 'var(--danger)' : event.availableSeats < 20 ? 'var(--warning)' : 'var(--success)'}">
                  ${event.availableSeats}
                </span>
                / ${event.totalSeats}
              </td>
              <td>
                <div class="table-actions">
                  <button class="btn btn-sm btn-secondary" onclick="editEvent('${event.id}')">Edit</button>
                  <button class="btn btn-sm btn-danger" onclick="deleteEvent('${event.id}')">Delete</button>
                </div>
              </td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// Render admin bookings table
// ---------------------------------------------------------------------------
function renderAdminBookings() {
  const container = document.getElementById('admin-bookings-list');

  if (adminBookings.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🎫</div>
        <h3>No bookings yet</h3>
        <p>Bookings will appear here once users start booking tickets</p>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="table-wrapper">
      <table class="table">
        <thead>
          <tr>
            <th>Booking ID</th>
            <th>User</th>
            <th>Event</th>
            <th>Tickets</th>
            <th>Total</th>
            <th>Status</th>
            <th>Booked On</th>
          </tr>
        </thead>
        <tbody>
          ${adminBookings
            .map(
              (booking) => `
            <tr>
              <td style="font-family: monospace; font-size: var(--font-size-xs);">${booking.id.slice(0, 8)}...</td>
              <td>
                <div>
                  <strong>${booking.userName}</strong>
                  <div style="font-size: var(--font-size-xs); color: var(--text-muted);">${booking.userEmail}</div>
                </div>
              </td>
              <td>${booking.eventTitle}</td>
              <td>${booking.tickets}</td>
              <td>${formatPrice(booking.totalPrice)}</td>
              <td>
                <span class="badge ${booking.status === 'confirmed' ? 'badge-confirmed' : 'badge-cancelled'}">
                  ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
              </td>
              <td style="white-space:nowrap;">${formatDate(booking.bookingDate)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// Event form — Create / Edit
// ---------------------------------------------------------------------------
function openEventForm(eventId = null) {
  editingEventId = eventId;
  const form = document.getElementById('event-form');
  form.reset();
  document.getElementById('ef-error').textContent = '';

  if (eventId) {
    // Edit mode
    const event = adminEvents.find((e) => e.id === eventId);
    if (!event) return;

    document.getElementById('event-form-title').textContent = 'Edit Event';
    document.getElementById('ef-submit-btn').textContent = 'Save Changes';
    document.getElementById('event-form-id').value = eventId;

    document.getElementById('ef-title').value = event.title;
    document.getElementById('ef-description').value = event.description;
    document.getElementById('ef-category').value = event.category;
    document.getElementById('ef-venue').value = event.venue;
    document.getElementById('ef-price').value = event.price;
    document.getElementById('ef-seats').value = event.totalSeats;

    // Format date for datetime-local input
    const d = new Date(event.date);
    const dateStr = d.toISOString().slice(0, 16);
    document.getElementById('ef-date').value = dateStr;
  } else {
    // Create mode
    document.getElementById('event-form-title').textContent = 'Create Event';
    document.getElementById('ef-submit-btn').textContent = 'Create Event';
    document.getElementById('event-form-id').value = '';
  }

  document.getElementById('event-form-modal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeEventForm() {
  document.getElementById('event-form-modal').classList.remove('active');
  document.body.style.overflow = '';
  editingEventId = null;
}

function editEvent(eventId) {
  openEventForm(eventId);
}

// ---------------------------------------------------------------------------
// Submit event form (create or update)
// ---------------------------------------------------------------------------
async function submitEventForm() {
  const errorEl = document.getElementById('ef-error');
  errorEl.textContent = '';

  const title = document.getElementById('ef-title').value.trim();
  const description = document.getElementById('ef-description').value.trim();
  const date = document.getElementById('ef-date').value;
  const category = document.getElementById('ef-category').value;
  const venue = document.getElementById('ef-venue').value.trim();
  const price = document.getElementById('ef-price').value;
  const totalSeats = document.getElementById('ef-seats').value;

  // Validate
  if (!title || !description || !date || !category || !venue || price === '' || !totalSeats) {
    errorEl.textContent = 'All fields are required';
    return;
  }

  if (title.length < 3) {
    errorEl.textContent = 'Title must be at least 3 characters';
    return;
  }

  if (description.length < 10) {
    errorEl.textContent = 'Description must be at least 10 characters';
    return;
  }

  if (Number(price) < 0) {
    errorEl.textContent = 'Price cannot be negative';
    return;
  }

  if (Number(totalSeats) < 1) {
    errorEl.textContent = 'Total seats must be at least 1';
    return;
  }

  const btn = document.getElementById('ef-submit-btn');
  btn.disabled = true;

  const body = { title, description, date, category, venue, price: Number(price), totalSeats: Number(totalSeats) };

  try {
    if (editingEventId) {
      await apiFetch(`/events/${editingEventId}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      });
      showToast('Event updated successfully');
    } else {
      await apiFetch('/events', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      showToast('Event created successfully');
    }

    closeEventForm();
    await loadAdminData();
  } catch (err) {
    errorEl.textContent = err.message;
  } finally {
    btn.disabled = false;
  }
}

// ---------------------------------------------------------------------------
// Delete event
// ---------------------------------------------------------------------------
async function deleteEvent(eventId) {
  const event = adminEvents.find((e) => e.id === eventId);
  if (!confirm(`Are you sure you want to delete "${event?.title}"? This will also cancel all related bookings.`)) {
    return;
  }

  try {
    await apiFetch(`/events/${eventId}`, { method: 'DELETE' });
    showToast('Event deleted successfully');
    await loadAdminData();
  } catch (err) {
    showToast(err.message, 'error');
  }
}
