import express from 'express';
import { supabase, isSupabaseConnected } from '../server.js';

const router = express.Router();

// Mock data store for when Supabase is not available
let mockScores = {};

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    // If Supabase is not connected, skip authentication for demo purposes
    if (!isSupabaseConnected()) {
      req.user = { id: 'demo-user' };
      return next();
    }
    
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
    console.error('Auth error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
};

// Get user's scores (last 5 only)
router.get('/', authenticate, async (req, res) => {
  try {
    // If Supabase is not connected, return mock data
    if (!isSupabaseConnected()) {
      const userId = req.user.id;
      const userScores = mockScores[userId] || [];
      const sortedScores = userScores.sort((a, b) => new Date(b.score_date) - new Date(a.score_date));
      return res.json(sortedScores.slice(0, 5));
    }
    
    const { data: scores, error } = await supabase
      .from('golf_scores')
      .select('*')
      .eq('user_id', req.user.id)
      .order('score_date', { ascending: false })
      .limit(5);
    
    if (error) throw error;
    res.json(scores || []);
  } catch (error) {
    console.error('Fetch scores error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Add new score
router.post('/', authenticate, async (req, res) => {
  try {
    const { score, score_date } = req.body;
    
    // Validate score
    if (!score || !score_date) {
      return res.status(400).json({ error: 'Score and date are required' });
    }
    
    if (score < 1 || score > 45) {
      return res.status(400).json({ error: 'Score must be between 1 and 45' });
    }
    
    const userId = req.user.id;
    
    // If Supabase is not connected, use mock data
    if (!isSupabaseConnected()) {
      if (!mockScores[userId]) {
        mockScores[userId] = [];
      }
      
      // Check if score exists for this date
      const existingScore = mockScores[userId].find(s => s.score_date === score_date);
      if (existingScore) {
        return res.status(400).json({ error: 'You already have a score for this date' });
      }
      
      // Keep only latest 5 scores
      if (mockScores[userId].length >= 5) {
        mockScores[userId] = mockScores[userId].sort((a, b) => new Date(a.score_date) - new Date(b.score_date)).slice(1);
      }
      
      const newScore = {
        id: Date.now().toString(),
        user_id: userId,
        score: parseInt(score),
        score_date,
        created_at: new Date().toISOString()
      };
      
      mockScores[userId].push(newScore);
      
      return res.json({ 
        success: true, 
        score: newScore,
        message: 'Score added successfully!'
      });
    }
    
    // Check if score exists for this date
    const { data: existing, error: checkError } = await supabase
      .from('golf_scores')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('score_date', score_date)
      .single();
    
    if (existing) {
      return res.status(400).json({ error: 'You already have a score for this date' });
    }
    
    // Get current scores count
    const { data: currentScores, error: countError } = await supabase
      .from('golf_scores')
      .select('id, score_date')
      .eq('user_id', req.user.id)
      .order('score_date', { ascending: true });
    
    // If user has 5 or more scores, delete the oldest
    if (currentScores && currentScores.length >= 5) {
      const oldestScore = currentScores[0];
      await supabase
        .from('golf_scores')
        .delete()
        .eq('id', oldestScore.id);
    }
    
    // Insert new score
    const { data: newScore, error: insertError } = await supabase
      .from('golf_scores')
      .insert([{
        user_id: req.user.id,
        score: parseInt(score),
        score_date
      }])
      .select()
      .single();
    
    if (insertError) throw insertError;
    
    res.json({ 
      success: true, 
      score: newScore,
      message: 'Score added successfully!'
    });
  } catch (error) {
    console.error('Add score error:', error);
    // If it's an RLS policy error, try to provide a helpful message
    if (error.message && error.message.includes('row-level security policy')) {
      res.status(400).json({ error: 'Database permissions not configured. Please contact administrator.' });
    } else {
      res.status(400).json({ error: error.message });
    }
  }
});

// Update score
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { score, score_date } = req.body;
    
    if (score < 1 || score > 45) {
      return res.status(400).json({ error: 'Score must be between 1 and 45' });
    }
    
    const { data: updated, error } = await supabase
      .from('golf_scores')
      .update({ score: parseInt(score), score_date })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ 
      success: true, 
      score: updated,
      message: 'Score updated successfully!'
    });
  } catch (error) {
    console.error('Update score error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Delete score
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { error } = await supabase
      .from('golf_scores')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);
    
    if (error) throw error;
    
    res.json({ 
      success: true, 
      message: 'Score deleted successfully!' 
    });
  } catch (error) {
    console.error('Delete score error:', error);
    res.status(400).json({ error: error.message });
  }
});

export default router;