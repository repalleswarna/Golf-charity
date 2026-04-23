import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Test Supabase connection
let supabaseConnected = false;
try {
  const testConnection = await supabase.from('charities').select('count').limit(1);
  if (testConnection.error) {
    console.warn('⚠️  Supabase connection test failed:', testConnection.error.message);
    supabaseConnected = false;
  } else {
    console.log('✅ Supabase connected successfully');
    supabaseConnected = true;
  }
} catch (error) {
  console.warn('⚠️  Supabase connection error:', error.message);
  supabaseConnected = false;
}

// Export connection status for routes to use
export const isSupabaseConnected = () => supabaseConnected;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

console.log('\n📦 Loading routes...');

// Import routes (with .js extension)
import authRoutes from './routes/auth.js';
import scoreRoutes from './routes/scores.js';
import charityRoutes from './routes/charities.js';
import drawRoutes from './routes/draws.js';
import adminRoutes from './routes/admin.js';
import subscriptionRoutes from './routes/subscription.js';
import profileRoutes from './routes/profile.js';

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/scores', scoreRoutes);
app.use('/api/charities', charityRoutes);
app.use('/api/draws', drawRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/profile', profileRoutes);

console.log('✅ All routes registered\n');

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// 404 handler
app.use((req, res) => {
  console.log(`❌ 404: ${req.method} ${req.url}`);
  res.status(404).json({ error: `Route not found: ${req.method} ${req.url}` });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`\n📡 Test these endpoints:`);
  console.log(`   http://localhost:${PORT}/api/health`);
  console.log(`   http://localhost:${PORT}/api/draws/upcoming`);
  console.log(`   http://localhost:${PORT}/api/profile/stats (needs token)`);
});