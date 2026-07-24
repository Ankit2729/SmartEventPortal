const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { events, bookings, findEventById } = require('../data/store');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ---------------------------------------------------------------------------
// GET /api/events — public, with search & filters
// ---------------------------------------------------------------------------
router.get('/', (req, res) => {
  const { category, venue, date, search } = req.query;

  let filtered = [...events];

  // Filter by category
  if (category && category !== 'all') {
    filtered = filtered.filter(
      (e) => e.category.toLowerCase() === category.toLowerCase()
    );
  }

  // Filter by venue (partial match)
  if (venue) {
    filtered = filtered.filter((e) =>
      e.venue.toLowerCase().includes(venue.toLowerCase())
    );
  }

  // Filter by date (exact day match)
  if (date) {
    const filterDate = new Date(date).toDateString();
    filtered = filtered.filter(
      (e) => new Date(e.date).toDateString() === filterDate
    );
  }

  // Search by title or description
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)
    );
  }

  // Sort by date (upcoming first)
  filtered.sort((a, b) => new Date(a.date) - new Date(b.date));

  res.json({ events: filtered });
});

// ---------------------------------------------------------------------------
// GET /api/events/:id — public
// ---------------------------------------------------------------------------
router.get('/:id', (req, res) => {
  const event = findEventById(req.params.id);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }
  res.json({ event });
});

// ---------------------------------------------------------------------------
// POST /api/events — admin only
// ---------------------------------------------------------------------------
router.post('/', protect, adminOnly, (req, res) => {
  const { title, description, date, venue, category, price, totalSeats, image } = req.body;

  // Validation
  if (!title || !description || !date || !venue || !category || price == null || !totalSeats) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (title.trim().length < 3) {
    return res.status(400).json({ message: 'Title must be at least 3 characters' });
  }

  if (description.trim().length < 10) {
    return res.status(400).json({ message: 'Description must be at least 10 characters' });
  }

  const eventDate = new Date(date);
  if (isNaN(eventDate.getTime())) {
    return res.status(400).json({ message: 'Invalid date format' });
  }

  const validCategories = ['Music', 'Tech', 'Sports', 'Art', 'Business', 'Food', 'Other'];
  if (!validCategories.includes(category)) {
    return res.status(400).json({ message: `Category must be one of: ${validCategories.join(', ')}` });
  }

  if (Number(price) < 0) {
    return res.status(400).json({ message: 'Price cannot be negative' });
  }

  if (Number(totalSeats) < 1) {
    return res.status(400).json({ message: 'Total seats must be at least 1' });
  }

  const newEvent = {
    id: uuidv4(),
    title: title.trim(),
    description: description.trim(),
    date: eventDate,
    venue: venue.trim(),
    category,
    price: Number(price),
    totalSeats: Number(totalSeats),
    availableSeats: Number(totalSeats),
    image: image || '',
    createdBy: req.user.id,
    createdAt: new Date(),
  };

  events.push(newEvent);

  res.status(201).json({ message: 'Event created successfully', event: newEvent });
});

// ---------------------------------------------------------------------------
// PUT /api/events/:id — admin only
// ---------------------------------------------------------------------------
router.put('/:id', protect, adminOnly, (req, res) => {
  const idx = events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const { title, description, date, venue, category, price, totalSeats, image } = req.body;

  // Calculate the seat difference when totalSeats changes
  const existingEvent = events[idx];
  let newAvailableSeats = existingEvent.availableSeats;

  if (totalSeats != null) {
    const seatDiff = Number(totalSeats) - existingEvent.totalSeats;
    newAvailableSeats = existingEvent.availableSeats + seatDiff;
    if (newAvailableSeats < 0) newAvailableSeats = 0;
  }

  events[idx] = {
    ...existingEvent,
    title: title ? title.trim() : existingEvent.title,
    description: description ? description.trim() : existingEvent.description,
    date: date ? new Date(date) : existingEvent.date,
    venue: venue ? venue.trim() : existingEvent.venue,
    category: category || existingEvent.category,
    price: price != null ? Number(price) : existingEvent.price,
    totalSeats: totalSeats != null ? Number(totalSeats) : existingEvent.totalSeats,
    availableSeats: newAvailableSeats,
    image: image !== undefined ? image : existingEvent.image,
  };

  res.json({ message: 'Event updated successfully', event: events[idx] });
});

// ---------------------------------------------------------------------------
// DELETE /api/events/:id — admin only
// ---------------------------------------------------------------------------
router.delete('/:id', protect, adminOnly, (req, res) => {
  const idx = events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ message: 'Event not found' });
  }

  // Cancel all related bookings
  bookings.forEach((b) => {
    if (b.eventId === req.params.id && b.status === 'confirmed') {
      b.status = 'cancelled';
    }
  });

  events.splice(idx, 1);

  res.json({ message: 'Event deleted successfully' });
});

module.exports = router;
