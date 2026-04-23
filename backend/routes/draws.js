import express from 'express';
import { supabase } from '../server.js';

const router = express.Router();

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
};

// GET /api/draws - Get all draws
router.get('/', async (req, res) => {
  try {
    const { data: draws, error } = await supabase
      .from('draws')
      .select('*')
      .order('draw_date', { ascending: false });
    
    if (error) throw error;
    res.json(draws || []);
  } catch (error) {
    console.error('Fetch draws error:', error);
    res.status(400).json({ error: error.message });
  }
});

// GET /api/draws/upcoming - Get upcoming draws (FIXED)
router.get('/upcoming', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const { data: draws, error } = await supabase
      .from('draws')
      .select('*')
      .gte('draw_date', today)
      .order('draw_date', { ascending: true })
      .limit(3);
    
    if (error) throw error;
    res.json(draws || []);
  } catch (error) {
    console.error('Fetch upcoming draws error:', error);
    res.status(400).json({ error: error.message });
  }
});

// GET /api/draws/my-entries - Get user's draw entries
router.get('/my-entries', authenticate, async (req, res) => {
  try {
    const { data: entries, error } = await supabase
      .from('draw_entries')
      .select(`
        *,
        draws:draw_id (*)
      `)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    res.json(entries || []);
  } catch (error) {
    console.error('Fetch entries error:', error);
    res.status(400).json({ error: error.message });
  }
});

// GET /api/draws/current - Get current draw
router.get('/current', async (req, res) => {
  try {
    const currentDate = new Date().toISOString().split('T')[0];
    
    const { data: draw, error } = await supabase
      .from('draws')
      .select('*')
      .eq('draw_date', currentDate)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    
    res.json(draw || null);
  } catch (error) {
    console.error('Fetch current draw error:', error);
    res.status(400).json({ error: error.message });
  }
});

// GET /api/draws/:id - Get draw by ID
router.get('/:id', async (req, res) => {
  try {
    const { data: draw, error } = await supabase
      .from('draws')
      .select('*')
      .eq('id', req.params.id)
      .single();
    
    if (error) throw error;
    res.json(draw);
  } catch (error) {
    console.error('Fetch draw error:', error);
    res.status(400).json({ error: error.message });
  }
});

export default router;