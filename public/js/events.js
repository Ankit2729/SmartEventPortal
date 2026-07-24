// ---------------------------------------------------------------------------
// events.js — Event browsing, filtering, detail modal, and ticket booking
// ---------------------------------------------------------------------------

const categoryIcons = {
  Music: '🎵', Tech: '💻', Sports: '⚽',
  Art: '🎨', Business: '💼', Food: '🍕', Other: '✨',
};

const categoryGradients = {
  Music: 'linear-gradient(135deg, #7c3aed 0%, #a78bfa 50%, #06b6d4 100%)',
  Tech: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
  Sports: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
  Art: 'linear-gradient(135deg, #ec4899 0%, #a78bfa 100%)',
  Business: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
  Food: 'linear-gradient(135deg, #f97316 0%, #eab308 100%)',
  Other: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
};

let allEvents = [];
let currentEventId = null;
let ticketCount = 1;

document.addEventListener('DOMContentLoaded', () => {
  loadEvents();

  // Filter listeners
  document.getElementById('filter-search').addEventListener('input', debounce(applyFilters, 300));
  document.getElementById('filter-category').addEventListener('change', applyFilters);
  document.getElementById('filter-date').addEventListener('change', applyFilters);

  // Close modal on overlay click
  document.getElementById('event-modal').addEventListener('click', (e) => {
    if (e.target.id === 'event-modal') closeModal();
  });

  // Close modal on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
});

// ---------------------------------------------------------------------------
// Load events from API
// ---------------------------------------------------------------------------
async function loadEvents() {
  const grid = document.getElementById('events-grid');
  grid.innerHTML = `
    <div class="loading-spinner" style="grid-column: 1 / -1;">
      <div class="spinner"></div>
      <span>Loading events...</span>
    </div>`;

  try {
    const data = await apiFetch('/events');
    allEvents = data.events || [];
    renderEvents(allEvents);
  } catch (err) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon">⚠️</div>
        <h3>Failed to load events</h3>
        <p>${err.message}</p>
      </div>`;
  }
}

// ---------------------------------------------------------------------------
// Apply filters
// ---------------------------------------------------------------------------
function applyFilters() {
  const search = document.getElementById('filter-search').value.toLowerCase().trim();
  const category = document.getElementById('filter-category').value;
  const date = document.getElementById('filter-date').value;

  let filtered = [...allEvents];

  if (search) {
    filtered = filtered.filter(
      (e) =>
        e.title.toLowerCase().includes(search) ||
        e.description.toLowerCase().includes(search) ||
        e.venue.toLowerCase().includes(search)
    );
  }

  if (category && category !== 'all') {
    filtered = filtered.filter((e) => e.category === category);
  }

  if (date) {
    const filterDate = new Date(date).toDateString();
    filtered = filtered.filter(
      (e) => new Date(e.date).toDateString() === filterDate
    );
  }

  renderEvents(filtered);
}

// ---------------------------------------------------------------------------
// Render events to grid
// ---------------------------------------------------------------------------
function renderEvents(events) {
  const grid = document.getElementById('events-grid');

  if (events.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon">🔍</div>
        <h3>No events found</h3>
        <p>Try adjusting your filters or search terms</p>
      </div>`;
    return;
  }

  grid.innerHTML = events
    .map(
      (event, i) => `
    <div class="card event-card animate-fade-up animate-delay-${(i % 6) + 1}" onclick="openEventModal('${event.id}')">
      <div class="event-card-image" style="background: ${categoryGradients[event.category] || categoryGradients.Other}">
        <span class="event-card-category">${event.category}</span>
        <span style="position:relative;z-index:2;font-size:3rem;">${categoryIcons[event.category] || '✨'}</span>
      </div>
      <div class="event-card-body">
        <h3 class="event-card-title">${event.title}</h3>
        <p class="event-card-desc">${event.description}</p>
        <div class="event-card-meta">
          <div class="event-card-meta-item">
            <span class="meta-icon">📅</span>
            <span>${formatDateTime(event.date)}</span>
          </div>
          <div class="event-card-meta-item">
            <span class="meta-icon">📍</span>
            <span>${event.venue}</span>
          </div>
        </div>
        <div class="event-card-footer">
          <span class="event-card-price">${formatPrice(event.price)}</span>
          <span class="event-card-seats ${event.availableSeats === 0 ? 'sold-out' : event.availableSeats < 20 ? 'low' : ''}">
            ${event.availableSeats === 0 ? 'Sold Out' : `${event.availableSeats} seats left`}
          </span>
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

// ---------------------------------------------------------------------------
// Event detail modal
// ---------------------------------------------------------------------------
function openEventModal(eventId) {
  const event = allEvents.find((e) => e.id === eventId);
  if (!event) return;

  currentEventId = eventId;
  ticketCount = 1;

  const isPast = new Date(event.date) < new Date();
  const isSoldOut = event.availableSeats === 0;
  const canBook = isLoggedIn() && !isPast && !isSoldOut;

  const modalContent = document.getElementById('modal-content');
  modalContent.innerHTML = `
    <div class="event-detail-header" style="background: ${categoryGradients[event.category] || categoryGradients.Other}">
      <span style="position:relative;z-index:2;">${categoryIcons[event.category] || '✨'}</span>
    </div>
    <div class="modal-header">
      <h2>${event.title}</h2>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <span class="badge badge-category" style="margin-bottom: var(--space-md);">${event.category}</span>
      <p style="color: var(--text-secondary); line-height: 1.7; margin-bottom: var(--space-lg);">${event.description}</p>

      <div class="event-detail-info">
        <div class="event-detail-info-item">
          <div class="event-detail-info-label">📅 Date & Time</div>
          <div class="event-detail-info-value">${formatDateTime(event.date)}</div>
        </div>
        <div class="event-detail-info-item">
          <div class="event-detail-info-label">📍 Venue</div>
          <div class="event-detail-info-value">${event.venue}</div>
        </div>
        <div class="event-detail-info-item">
          <div class="event-detail-info-label">💰 Price</div>
          <div class="event-detail-info-value">${formatPrice(event.price)} per ticket</div>
        </div>
        <div class="event-detail-info-item">
          <div class="event-detail-info-label">💺 Available Seats</div>
          <div class="event-detail-info-value" style="color: ${isSoldOut ? 'var(--danger)' : event.availableSeats < 20 ? 'var(--warning)' : 'var(--success)'}">
            ${isSoldOut ? 'Sold Out' : `${event.availableSeats} / ${event.totalSeats}`}
          </div>
        </div>
      </div>

      ${isPast ? '<p style="color: var(--danger); font-weight: 600; text-align: center; margin-top: var(--space-lg);">This event has already passed</p>' : ''}

      ${canBook ? `
        <div style="border-top: 1px solid var(--border-color); padding-top: var(--space-lg); margin-top: var(--space-lg);">
          <h3 style="font-size: var(--font-size-lg); margin-bottom: var(--space-md);">Book Tickets</h3>
          <div class="ticket-selector">
            <label>Tickets:</label>
            <div class="quantity-control">
              <button class="quantity-btn" onclick="changeTicketCount(-1)">−</button>
              <input type="text" class="quantity-value" id="ticket-count" value="1" readonly>
              <button class="quantity-btn" onclick="changeTicketCount(1)">+</button>
            </div>
            <span style="color: var(--text-secondary); font-size: var(--font-size-sm);">
              Total: <strong style="color: var(--text-primary);" id="ticket-total">${formatPrice(event.price)}</strong>
            </span>
          </div>
        </div>
      ` : ''}

      ${!isLoggedIn() && !isPast && !isSoldOut ? `
        <div style="text-align: center; margin-top: var(--space-lg); padding-top: var(--space-lg); border-top: 1px solid var(--border-color);">
          <p style="color: var(--text-secondary); margin-bottom: var(--space-md);">Please log in to book tickets</p>
          <a href="/login.html" class="btn btn-primary">Sign In to Book</a>
        </div>
      ` : ''}
    </div>

    ${canBook ? `
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" id="book-btn" onclick="bookTickets()">
          Book Now — ${formatPrice(event.price)}
        </button>
      </div>
    ` : ''}
  `;

  document.getElementById('event-modal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('event-modal').classList.remove('active');
  document.body.style.overflow = '';
}

// ---------------------------------------------------------------------------
// Ticket quantity
// ---------------------------------------------------------------------------
function changeTicketCount(delta) {
  const event = allEvents.find((e) => e.id === currentEventId);
  if (!event) return;

  ticketCount = Math.max(1, Math.min(10, Math.min(event.availableSeats, ticketCount + delta)));

  document.getElementById('ticket-count').value = ticketCount;
  const total = ticketCount * event.price;
  document.getElementById('ticket-total').textContent = formatPrice(total);

  const bookBtn = document.getElementById('book-btn');
  if (bookBtn) {
    bookBtn.textContent = `Book Now — ${formatPrice(total)}`;
  }
}

// ---------------------------------------------------------------------------
// Book tickets
// ---------------------------------------------------------------------------
async function bookTickets() {
  const btn = document.getElementById('book-btn');
  if (!btn) return;

  btn.disabled = true;
  btn.textContent = 'Booking...';

  try {
    const data = await apiFetch('/bookings', {
      method: 'POST',
      body: JSON.stringify({
        eventId: currentEventId,
        tickets: ticketCount,
      }),
    });

    const booking = data.booking;

    // Show confirmation in modal
    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = `
      <div class="modal-header">
        <h2>Booking Confirmed!</h2>
        <button class="modal-close" onclick="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="confirmation-card">
          <div class="confirmation-icon">🎉</div>
          <h3 style="font-size: var(--font-size-xl); margin-bottom: var(--space-sm);">You're all set!</h3>
          <p style="color: var(--text-secondary);">Your tickets have been booked successfully</p>

          <div class="confirmation-details">
            <div class="confirmation-item">
              <div class="confirmation-item-label">Event</div>
              <div class="confirmation-item-value">${booking.eventTitle}</div>
            </div>
            <div class="confirmation-item">
              <div class="confirmation-item-label">Date</div>
              <div class="confirmation-item-value">${formatDateTime(booking.eventDate)}</div>
            </div>
            <div class="confirmation-item">
              <div class="confirmation-item-label">Venue</div>
              <div class="confirmation-item-value">${booking.eventVenue}</div>
            </div>
            <div class="confirmation-item">
              <div class="confirmation-item-label">Tickets</div>
              <div class="confirmation-item-value">${booking.tickets}</div>
            </div>
            <div class="confirmation-item" style="grid-column: 1 / -1;">
              <div class="confirmation-item-label">Total Price</div>
              <div class="confirmation-item-value" style="font-size: var(--font-size-xl); background: var(--gradient-primary); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                ${formatPrice(booking.totalPrice)}
              </div>
            </div>
            <div class="confirmation-item" style="grid-column: 1 / -1;">
              <div class="confirmation-item-label">Booking ID</div>
              <div class="confirmation-item-value" style="font-size: var(--font-size-xs); color: var(--text-muted); word-break: break-all;">${booking.id}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <a href="/my-bookings.html" class="btn btn-secondary">View My Bookings</a>
        <button class="btn btn-primary" onclick="closeModal()">Continue Browsing</button>
      </div>
    `;

    // Refresh the events list to update seat counts
    await loadEvents();
    applyFilters();

    showToast('Booking confirmed! 🎉');
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
    btn.textContent = `Book Now — ${formatPrice(ticketCount * (allEvents.find((e) => e.id === currentEventId)?.price || 0))}`;
  }
}

// ---------------------------------------------------------------------------
// Debounce utility
// ---------------------------------------------------------------------------
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
