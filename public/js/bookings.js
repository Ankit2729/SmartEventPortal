// ---------------------------------------------------------------------------
// bookings.js — User's booking history and cancellation
// ---------------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  // Auth check
  if (!isLoggedIn()) {
    window.location.href = '/login.html';
    return;
  }

  loadBookings();
});

// ---------------------------------------------------------------------------
// Load user's bookings
// ---------------------------------------------------------------------------
async function loadBookings() {
  const container = document.getElementById('bookings-container');
  container.innerHTML = `
    <div class="loading-spinner">
      <div class="spinner"></div>
      <span>Loading your bookings...</span>
    </div>`;

  try {
    const data = await apiFetch('/bookings/my');
    const bookings = data.bookings || [];

    if (bookings.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🎫</div>
          <h3>No bookings yet</h3>
          <p>Browse events and book your first tickets!</p>
          <a href="/events.html" class="btn btn-primary" style="margin-top: var(--space-lg);">Browse Events</a>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: var(--space-lg);">
        ${bookings
          .map(
            (booking, i) => `
          <div class="card card-flat booking-card animate-fade-up animate-delay-${(i % 6) + 1}">
            <div class="booking-status-bar ${booking.status}"></div>
            <div class="booking-details">
              <h3>${booking.eventTitle}</h3>
              <div class="booking-meta">
                <span>📅 ${formatDateTime(booking.eventDate)}</span>
                <span>📍 ${booking.eventVenue}</span>
                <span>🎫 ${booking.tickets} ticket${booking.tickets > 1 ? 's' : ''}</span>
                <span class="badge ${booking.status === 'confirmed' ? 'badge-confirmed' : 'badge-cancelled'}">
                  ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
              </div>
              <div style="margin-top: var(--space-sm); font-size: var(--font-size-xs); color: var(--text-muted);">
                Booked on ${formatDate(booking.bookingDate)} · ID: ${booking.id.slice(0, 8)}...
              </div>
            </div>
            <div class="booking-actions">
              <div class="booking-price">${formatPrice(booking.totalPrice)}</div>
              ${
                booking.status === 'confirmed'
                  ? `<button class="btn btn-sm btn-danger" onclick="cancelBooking('${booking.id}')">Cancel</button>`
                  : ''
              }
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <h3>Failed to load bookings</h3>
        <p>${err.message}</p>
      </div>`;
  }
}

// ---------------------------------------------------------------------------
// Cancel a booking
// ---------------------------------------------------------------------------
async function cancelBooking(bookingId) {
  if (!confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
    return;
  }

  try {
    await apiFetch(`/bookings/${bookingId}/cancel`, { method: 'PUT' });
    showToast('Booking cancelled successfully');
    await loadBookings();
  } catch (err) {
    showToast(err.message, 'error');
  }
}
