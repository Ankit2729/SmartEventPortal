const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// ---------------------------------------------------------------------------
// In-memory data store — all data lives here and resets on server restart
// ---------------------------------------------------------------------------

const users = [];
const events = [];
const bookings = [];

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

async function seedData() {
  // Hash passwords
  const adminPass = await bcrypt.hash('admin123', 10);
  const userPass = await bcrypt.hash('user123', 10);

  // Seed users
  users.push(
    {
      id: uuidv4(),
      name: 'Admin User',
      email: 'admin@events.com',
      password: adminPass,
      role: 'admin',
      createdAt: new Date(),
    },
    {
      id: uuidv4(),
      name: 'John Doe',
      email: 'user@events.com',
      password: userPass,
      role: 'user',
      createdAt: new Date(),
    }
  );

  // Seed events (dates set in the future)
  const now = new Date();
  events.push(
    {
      id: uuidv4(),
      title: 'Neon Pulse Music Festival',
      description:
        'Experience an electrifying night of live electronic music performances featuring top DJs from around the world. Immersive light shows, multiple stages, and a vibrant atmosphere await you.',
      date: new Date(now.getFullYear(), now.getMonth() + 1, 15, 18, 0),
      venue: 'Skyline Arena, Mumbai',
      category: 'Music',
      price: 1500,
      totalSeats: 500,
      availableSeats: 500,
      image: '',
      createdBy: users[0].id,
      createdAt: new Date(),
    },
    {
      id: uuidv4(),
      title: 'AI & Future Tech Summit 2025',
      description:
        'A two-day conference exploring breakthroughs in artificial intelligence, machine learning, quantum computing, and blockchain. Keynotes, workshops, and networking with industry leaders.',
      date: new Date(now.getFullYear(), now.getMonth() + 1, 22, 9, 0),
      venue: 'Tech Convention Center, Bangalore',
      category: 'Tech',
      price: 2500,
      totalSeats: 300,
      availableSeats: 300,
      image: '',
      createdBy: users[0].id,
      createdAt: new Date(),
    },
    {
      id: uuidv4(),
      title: 'Champions League Football Screening',
      description:
        'Watch the UEFA Champions League final on a giant 40-foot LED screen with surround sound. Food trucks, fan zones, and giveaways throughout the event.',
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 10, 20, 0),
      venue: 'Central Sports Complex, Delhi',
      category: 'Sports',
      price: 500,
      totalSeats: 1000,
      availableSeats: 1000,
      image: '',
      createdBy: users[0].id,
      createdAt: new Date(),
    },
    {
      id: uuidv4(),
      title: 'Contemporary Art Exhibition',
      description:
        'A curated showcase of contemporary art from 50+ emerging and established artists. Interactive installations, live painting sessions, and guided gallery tours.',
      date: new Date(now.getFullYear(), now.getMonth() + 2, 5, 10, 0),
      venue: 'National Art Gallery, Chennai',
      category: 'Art',
      price: 800,
      totalSeats: 200,
      availableSeats: 200,
      image: '',
      createdBy: users[0].id,
      createdAt: new Date(),
    },
    {
      id: uuidv4(),
      title: 'Startup Founders Meetup',
      description:
        'Connect with fellow entrepreneurs, investors, and mentors. Pitch competitions, panel discussions on scaling startups, and one-on-one mentorship slots available.',
      date: new Date(now.getFullYear(), now.getMonth() + 1, 8, 14, 0),
      venue: 'Innovation Hub, Hyderabad',
      category: 'Business',
      price: 1200,
      totalSeats: 150,
      availableSeats: 150,
      image: '',
      createdBy: users[0].id,
      createdAt: new Date(),
    },
    {
      id: uuidv4(),
      title: 'Street Food Festival',
      description:
        'Savour cuisines from 30+ street food vendors across India. Live cooking demos by celebrity chefs, food challenges, and a dessert paradise zone.',
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 20, 11, 0),
      venue: 'Jubilee Park, Pune',
      category: 'Food',
      price: 300,
      totalSeats: 800,
      availableSeats: 800,
      image: '',
      createdBy: users[0].id,
      createdAt: new Date(),
    }
  );

  console.log(`✓ Seeded ${users.length} users and ${events.length} events`);
}

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

function findUserByEmail(email) {
  return users.find((u) => u.email === email.toLowerCase());
}

function findUserById(id) {
  return users.find((u) => u.id === id);
}

function findEventById(id) {
  return events.find((e) => e.id === id);
}

function findBookingById(id) {
  return bookings.find((b) => b.id === id);
}

module.exports = {
  users,
  events,
  bookings,
  seedData,
  findUserByEmail,
  findUserById,
  findEventById,
  findBookingById,
};
