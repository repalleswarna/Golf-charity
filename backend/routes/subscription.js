import express from 'express';
import { supabase } from '../server.js';

const router = express.Router();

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

// Get subscription plans
router.get('/plans', (req, res) => {
  res.json({
    plans: [
      { 
        id: 'monthly', 
        name: 'Monthly', 
        price: 20, 
        features: ['Enter monthly draws', 'Support charity', 'Track your scores']
      },
      { 
        id: 'yearly', 
        name: 'Yearly', 
        price: 200, 
        savings: 'Save $40',
        features: ['All monthly features', '2 months free', 'Priority support']
      }
    ]
  });
});

// Get subscription status
router.get('/status', authenticate, async (req, res) => {
  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('subscription_status, subscription_plan, subscription_end_date')
      .eq('user_id', req.user.id)
      .single();
    
    if (error) throw error;
    
    const isActive = profile?.subscription_status === 'active';
    const endDate = profile?.subscription_end_date;
    const isExpired = endDate && new Date(endDate) < new Date();
    
    res.json({
      success: true,
      subscription: {
        status: isExpired ? 'expired' : profile?.subscription_status,
        plan: profile?.subscription_plan,
        end_date: endDate,
        is_active: isActive && !isExpired
      }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Create subscription
router.post('/create', authenticate, async (req, res) => {
  try {
    const { plan_id } = req.body;
    
    const endDate = new Date();
    if (plan_id === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }
    
    const { data: profile, error } = await supabase
      .from('profiles')
      .update({
        subscription_status: 'active',
        subscription_plan: plan_id,
        subscription_end_date: endDate.toISOString(),
        updated_at: new Date()
      })
      .eq('user_id', req.user.id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({
      success: true,
      subscription: {
        status: 'active',
        plan: plan_id,
        end_date: endDate,
        message: `Successfully subscribed to ${plan_id} plan`
      }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Cancel subscription
router.post('/cancel', authenticate, async (req, res) => {
  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .update({
        subscription_status: 'cancelled',
        updated_at: new Date()
      })
      .eq('user_id', req.user.id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({
      success: true,
      message: 'Subscription cancelled successfully'
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;