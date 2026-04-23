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

// GET /api/profile/stats - User statistics
router.get('/stats', authenticate, async (req, res) => {
  try {
    console.log('Fetching stats for user:', req.user.id);
    
    // Get draw entries count
    const { count: drawsEntered, error: drawsError } = await supabase
      .from('draw_entries')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.user.id);
    
    if (drawsError) console.error('Draws error:', drawsError);
    
    // Get total winnings
    const { data: winnings, error: winningsError } = await supabase
      .from('draw_entries')
      .select('prize_amount, is_paid')
      .eq('user_id', req.user.id)
      .eq('is_winner', true);
    
    if (winningsError) console.error('Winnings error:', winningsError);
    
    const totalWon = winnings?.reduce((sum, w) => sum + (w.prize_amount || 0), 0) || 0;
    const pendingWinnings = winnings?.filter(w => !w.is_paid).reduce((sum, w) => sum + (w.prize_amount || 0), 0) || 0;
    
    // Get subscription status
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('subscription_status, subscription_plan, subscription_end_date')
      .eq('user_id', req.user.id)
      .single();
    
    if (profileError) console.error('Profile error:', profileError);
    
    res.json({
      success: true,
      stats: {
        drawsEntered: drawsEntered || 0,
        totalWon,
        pendingWinnings,
        subscriptionStatus: profile?.subscription_status || 'inactive',
        subscriptionPlan: profile?.subscription_plan,
        subscriptionEndDate: profile?.subscription_end_date
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(400).json({ error: error.message });
  }
});

// GET /api/profile/me - Get user profile
router.get('/me', authenticate, async (req, res) => {
  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', req.user.id)
      .single();
    
    if (error) throw error;
    
    res.json({
      success: true,
      profile: {
        ...profile,
        email: req.user.email,
        created_at: req.user.created_at
      }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/profile/me - Update profile
router.put('/me', authenticate, async (req, res) => {
  try {
    const { full_name, phone, address, avatar_url } = req.body;
    
    const { data: updated, error } = await supabase
      .from('profiles')
      .update({ 
        full_name, 
        phone, 
        address, 
        avatar_url,
        updated_at: new Date()
      })
      .eq('user_id', req.user.id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ success: true, profile: updated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST /api/profile/upload-avatar - Upload profile picture
router.post('/upload-avatar', authenticate, async (req, res) => {
  try {
    const { avatar } = req.body;
    
    if (!avatar) {
      return res.status(400).json({ error: 'Avatar image is required' });
    }
    
    // Convert base64 to buffer
    const base64Data = avatar.split(',')[1];
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Generate unique filename
    const timestamp = Date.now();
    const filename = `${req.user.id}-${timestamp}.jpg`;
    const bucketPath = `avatars/${filename}`;
    
    // Upload to Supabase Storage
    const { data, error: uploadError } = await supabase.storage
      .from('profiles')
      .upload(bucketPath, buffer, {
        contentType: 'image/jpeg',
        upsert: true
      });
    
    if (uploadError) throw uploadError;
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from('profiles')
      .getPublicUrl(bucketPath);
    
    const avatar_url = urlData.publicUrl;
    
    // Update profile with avatar URL
    const { data: updated, error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url, updated_at: new Date() })
      .eq('user_id', req.user.id)
      .select()
      .single();
    
    if (updateError) throw updateError;
    
    res.json({ 
      success: true, 
      avatar_url,
      profile: updated 
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(400).json({ error: error.message || 'Failed to upload avatar' });
  }
});

// POST /api/profile/change-password - Change password
router.post('/change-password', authenticate, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    
    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Current and new password required' });
    }
    
    if (new_password.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    
    const { error } = await supabase.auth.updateUser({
      password: new_password
    });
    
    if (error) throw error;
    
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST /api/profile/forgot-password - Forgot password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.FRONTEND_URL}/reset-password`,
    });
    
    if (error) throw error;
    
    res.json({ 
      success: true, 
      message: 'Password reset email sent. Check your inbox.' 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST /api/profile/reset-password - Reset password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, new_password } = req.body;
    
    if (!token || !new_password) {
      return res.status(400).json({ error: 'Token and new password required' });
    }
    
    if (new_password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    
    const { error } = await supabase.auth.updateUser({
      password: new_password
    });
    
    if (error) throw error;
    
    res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;