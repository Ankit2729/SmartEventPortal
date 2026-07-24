const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { bookings, findEventById, findBookingById } = require('../data/store');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ---------------------------------------------------------------------------
// POST /api/bookings — book tickets (protected)
// ---------------------------------------------------------------------------
router.post('/', protect, (req, res) => {
  const { eventId, tickets } = req.body;

  if (!eventId || !tickets) {
    return res.status(400).json({ message: 'Event ID and number of tickets are required' });
  }

  const ticketCount = Number(tickets);
  if (!Number.isInteger(ticketCount) || ticketCount < 1) {
    return res.status(400).json({ message: 'Tickets must be a positive integer' });
  }

  if (ticketCount > 10) {
    return res.status(400).json({ message: 'Maximum 10 tickets per booking' });
  }

  const event = findEventById(eventId);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  // Check event date is in the future
  if (new Date(event.date) < new Date()) {
    return res.status(400).json({ message: 'Cannot book tickets for past events' });
  }

  // Check availability
  if (event.availableSeats < ticketCount) {
    return res
      .status(400)
      .json({
        message:
          event.availableSeats === 0
            ? 'This event is sold out'
            : `Only ${event.availableSeats} seat(s) remaining`,
      });
  }

  // Decrement seats
  event.availableSeats -= ticketCount;

  const booking = {
    id: uuidv4(),
    userId: req.user.id,
    userName: req.user.name,
    userEmail: req.user.email,
    eventId: event.id,
    eventTitle: event.title,
    eventDate: event.date,
    eventVenue: event.venue,
    tickets: ticketCount,
    totalPrice: ticketCount * event.price,
    status: 'confirmed',
    bookingDate: new Date(),
  };

  bookings.push(booking);

  res.status(201).json({ message: 'Booking confirmed!', booking });
});

// ---------------------------------------------------------------------------
// GET /api/bookings/my — user's bookings (protected)
// ---------------------------------------------------------------------------
router.get('/my', protect, (req, res) => {
  const userBookings = bookings
    .filter((b) => b.userId === req.user.id)
    .sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate));

  res.json({ bookings: userBookings });
});

// ---------------------------------------------------------------------------
// PUT /api/bookings/:id/cancel — cancel a booking (protected)
// ---------------------------------------------------------------------------
router.put('/:id/cancel', protect, (req, res) => {
  const booking = findBookingById(req.params.id);

  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  // Only the booking owner or admin can cancel
  if (booking.userId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to cancel this booking' });
  }

  if (booking.status === 'cancelled') {
    return res.status(400).json({ message: 'Booking is already cancelled' });
  }

  // Restore seats
  const event = findEventById(booking.eventId);
  if (event) {
    event.availableSeats += booking.tickets;
  }

  booking.status = 'cancelled';

  res.json({ message: 'Booking cancelled successfully', booking });
});

// ---------------------------------------------------------------------------
// GET /api/bookings — all bookings (admin only)
// ---------------------------------------------------------------------------
router.get('/', protect, adminOnly, (req, res) => {
  const allBookings = [...bookings].sort(
    (a, b) => new Date(b.bookingDate) - new Date(a.bookingDate)
  );
  res.json({ bookings: allBookings });
});

module.exports = router;
