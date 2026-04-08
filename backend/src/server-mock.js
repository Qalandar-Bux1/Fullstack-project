// Mock backend for testing without PostgreSQL
import cors from 'cors';
import express from 'express';
import http from 'http';
import jwt from 'jsonwebtoken';
import { Server as SocketIOServer } from 'socket.io';

const app = express();
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.options('*', cors());
app.use(express.json());

const JWT_SECRET = 'dev-secret-key';
const USERS_DB = new Map(); // In-memory user storage
const NOTIFICATIONS_DB = new Map(); // userId -> notification[]

// Add demo user
const demoUser = {
  id: '1',
  email: 'admin@agency.com',
  full_name: 'Admin User',
  password: 'password' // In real app, this would be hashed
};
USERS_DB.set(demoUser.email, demoUser);

NOTIFICATIONS_DB.set(demoUser.id, [
  {
    id: 'n1',
    title: 'Welcome to the dashboard',
    message: 'Your mock backend is running. Notifications are enabled.',
    severity: 'info',
    created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    is_read: false,
  },
]);

// Middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

const requireAuth = (req, res, next) => {
  const raw = req.headers.authorization;
  const token = raw?.startsWith('Bearer ') ? raw.slice('Bearer '.length) : raw;

  if (!token) {
    return res.status(401).json({ message: 'Missing token' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Login endpoint
app.post('/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = USERS_DB.get(email);
    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      access_token: token,
      token_type: 'Bearer',
      expires_in: '24h',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Signup endpoint
app.post('/auth/signup', (req, res) => {
  try {
    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        message: 'Full name, email, and password required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    if (USERS_DB.has(email)) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const newUser = {
      id: Date.now().toString(),
      full_name,
      email,
      password, // In real app, this would be hashed
    };

    USERS_DB.set(email, newUser);

    const token = jwt.sign(
      { sub: newUser.id, email: newUser.email, full_name: newUser.full_name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      access_token: token,
      token_type: 'Bearer',
      expires_in: '24h',
      user: {
        id: newUser.id,
        email: newUser.email,
        full_name: newUser.full_name,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get campaigns endpoint (with mock data)
app.get('/campaigns', (req, res) => {
  const mockCampaigns = [
    {
      id: '1',
      name: 'Summer Sale Campaign',
      client: 'TechStore Inc',
      status: 'active',
      budget: 50000,
      spend: 35000,
      impressions: 250000,
      clicks: 15000,
      conversions: 450,
      revenue: 45000,
      start_date: '2026-03-01',
      end_date: '2026-04-30',
      roi: 28.5,
    },
    {
      id: '2',
      name: 'Spring Product Launch',
      client: 'Fashion Co',
      status: 'active',
      budget: 75000,
      spend: 68000,
      impressions: 400000,
      clicks: 22000,
      conversions: 650,
      revenue: 85000,
      start_date: '2026-02-15',
      end_date: '2026-05-15',
      roi: 25,
    },
    {
      id: '3',
      name: 'Email Retargeting',
      client: 'TechStore Inc',
      status: 'paused',
      budget: 25000,
      spend: 12000,
      impressions: 180000,
      clicks: 5400,
      conversions: 150,
      revenue: 18000,
      start_date: '2026-03-10',
      end_date: null,
      roi: 50,
    },
  ];

  res.json({
    data: mockCampaigns,
    total: mockCampaigns.length,
    page: 1,
    limit: 100,
  });
});

// Delete campaign (mock)
app.delete('/campaigns/:id', (req, res) => {
  res.json({ message: 'Campaign deleted successfully' });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', mode: 'mock' });
});

// Notifications
app.get('/notifications', requireAuth, (req, res) => {
  const userId = req.user?.sub;
  const list = NOTIFICATIONS_DB.get(String(userId)) || [];
  const unreadCount = list.reduce((acc, item) => acc + (item.is_read ? 0 : 1), 0);
  res.json({ data: list, unread_count: unreadCount });
});

app.patch('/notifications/:id/read', requireAuth, (req, res) => {
  const userId = req.user?.sub;
  const list = NOTIFICATIONS_DB.get(String(userId)) || [];
  const updated = list.map((item) =>
    item.id === req.params.id ? { ...item, is_read: true } : item
  );
  NOTIFICATIONS_DB.set(String(userId), updated);
  res.json({ message: 'Notification marked as read' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:5174'],
  },
});

io.use((socket, next) => {
  const raw = socket.handshake.auth?.token || socket.handshake.headers.authorization;
  const token = raw?.startsWith('Bearer ') ? raw.slice('Bearer '.length) : raw;

  if (!token) {
    return next(new Error('Missing token'));
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    socket.user = payload;
    return next();
  } catch {
    return next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.user?.sub;
  if (userId) {
    socket.join(`user:${userId}`);
  }
});

server.listen(PORT, () => {
  console.log(`✅ Mock Backend running on http://localhost:${PORT}`);
  console.log(`📝 Demo Account: admin@agency.com / password`);
});
