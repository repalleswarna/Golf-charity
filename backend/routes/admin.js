import express from 'express';
import { supabase } from '../server.js';

const router = express.Router();

// Admin authentication middleware
const authenticateAdmin = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    
    // Get user profile to check if admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('email, is_admin')
      .eq('user_id', user.id)
      .single();
    
    // Admin emails list
    const adminEmails = ['admin@example.com', 'swarnarepalle2199@gmail.com'];
    
    if (!adminEmails.includes(profile?.email) && !profile?.is_admin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
};

// Get dashboard statistics
router.get('/stats', authenticateAdmin, async (req, res) => {
  try {
    // Total users
    const { count: totalUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    
    // Active subscriptions
    const { count: activeSubscriptions } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('subscription_status', 'active');
    
    // Total prize pool
    const { data: prizeData } = await supabase
      .from('draws')
      .select('total_prize_pool')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(1);
    
    // Total donated to charity
    const { data: charities } = await supabase
      .from('charities')
      .select('total_raised');
    
    const totalDonated = charities?.reduce((sum, c) => sum + (c.total_raised || 0), 0) || 0;
    
    // Total winners
    const { count: totalWinners } = await supabase
      .from('draw_entries')
      .select('*', { count: 'exact', head: true })
      .eq('is_winner', true);
    
    // Monthly active users (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { count: monthlyActive } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString());
    
    res.json({
      totalUsers: totalUsers || 0,
      activeSubscriptions: activeSubscriptions || 0,
      totalPrizePool: prizeData?.[0]?.total_prize_pool || 0,
      totalDonated,
      totalWinners: totalWinners || 0,
      monthlyActive: monthlyActive || 0
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get all users with pagination
router.get('/users', authenticateAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;
    
    let query = supabase
      .from('profiles')
      .select('*', { count: 'exact' });
    
    if (search) {
      query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`);
    }
    
    const { data: users, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (error) throw error;
    
    res.json({
      users: users || [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count || 0,
        pages: Math.ceil((count || 0) / limit)
      }
    });
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get single user
router.get('/users/:id', authenticateAdmin, async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', req.params.id)
      .single();
    
    if (error) throw error;
    
    // Get user's scores
    const { data: scores } = await supabase
      .from('golf_scores')
      .select('*')
      .eq('user_id', user.user_id)
      .order('score_date', { ascending: false });
    
    // Get user's draw entries
    const { data: drawEntries } = await supabase
      .from('draw_entries')
      .select('*, draws(*)')
      .eq('user_id', user.user_id);
    
    res.json({
      user,
      scores: scores || [],
      drawEntries: drawEntries || []
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update user
router.put('/users/:id', authenticateAdmin, async (req, res) => {
  try {
    const { subscription_status, subscription_plan, charity_percentage, full_name } = req.body;
    
    const { data: updated, error } = await supabase
      .from('profiles')
      .update({ 
        subscription_status, 
        subscription_plan, 
        charity_percentage,
        full_name,
        updated_at: new Date()
      })
      .eq('id', req.params.id)
      .select()
      .single();
    
    if (error) throw error;
    res.json({ success: true, user: updated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete user
router.delete('/users/:id', authenticateAdmin, async (req, res) => {
  try {
    // First get the user_id
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('id', req.params.id)
      .single();
    
    if (profile) {
      // Delete user from auth
      await supabase.auth.admin.deleteUser(profile.user_id);
    }
    
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all draws
router.get('/draws', authenticateAdmin, async (req, res) => {
  try {
    const { data: draws, error } = await supabase
      .from('draws')
      .select('*')
      .order('draw_date', { ascending: false });
    
    if (error) throw error;
    res.json(draws || []);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Create new draw
router.post('/draws', authenticateAdmin, async (req, res) => {
  try {
    const { draw_date } = req.body;
    
    if (!draw_date) {
      return res.status(400).json({ error: 'Draw date is required' });
    }
    
    const { data: draw, error } = await supabase
      .from('draws')
      .insert([{ 
        draw_date, 
        is_published: false,
        total_prize_pool: 0,
        jackpot_amount: 0
      }])
      .select()
      .single();
    
    if (error) throw error;
    res.json({ success: true, draw });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Run draw (random or algorithmic)
router.post('/draws/:id/run', authenticateAdmin, async (req, res) => {
  try {
    const { drawType = 'random' } = req.body;
    const drawId = req.params.id;
    
    // Get all active subscribers with their scores
    const { data: activeUsers } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('subscription_status', 'active');
    
    if (!activeUsers || activeUsers.length === 0) {
      return res.status(400).json({ error: 'No active users found' });
    }
    
    // Get all scores for active users
    const { data: allScores } = await supabase
      .from('golf_scores')
      .select('user_id, score')
      .in('user_id', activeUsers.map(u => u.user_id));
    
    // Group scores by user
    const userScores = {};
    allScores?.forEach(score => {
      if (!userScores[score.user_id]) userScores[score.user_id] = [];
      userScores[score.user_id].push(score.score);
    });
    
    // Generate winning numbers
    let winningNumbers;
    if (drawType === 'random') {
      // Random numbers between 1-45
      winningNumbers = [];
      while (winningNumbers.length < 5) {
        const num = Math.floor(Math.random() * 45) + 1;
        if (!winningNumbers.includes(num)) winningNumbers.push(num);
      }
      winningNumbers.sort((a, b) => a - b);
    } else {
      // Algorithmic: most frequent scores
      const scoreFrequency = {};
      allScores?.forEach(s => {
        scoreFrequency[s.score] = (scoreFrequency[s.score] || 0) + 1;
      });
      const sortedScores = Object.entries(scoreFrequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(s => parseInt(s[0]));
      winningNumbers = sortedScores.sort((a, b) => a - b);
    }
    
    // Calculate winners
    const winners = { match3: [], match4: [], match5: [] };
    
    for (const [userId, scores] of Object.entries(userScores)) {
      const matches = scores.filter(s => winningNumbers.includes(s)).length;
      if (matches === 3) winners.match3.push(userId);
      if (matches === 4) winners.match4.push(userId);
      if (matches === 5) winners.match5.push(userId);
    }
    
    // Calculate prize pool
    const activeCount = activeUsers.length;
    const monthlyFee = 20;
    const prizePool = activeCount * monthlyFee * 0.5;
    const jackpotAmount = prizePool * 0.4;
    const tier4Amount = prizePool * 0.35;
    const tier3Amount = prizePool * 0.25;
    
    // Get previous jackpot rollover
    const { data: previousDraw } = await supabase
      .from('draws')
      .select('jackpot_amount')
      .eq('is_published', true)
      .order('draw_date', { ascending: false })
      .limit(1);
    
    const rolloverAmount = previousDraw?.[0]?.jackpot_amount || 0;
    const totalJackpot = jackpotAmount + rolloverAmount;
    
    // Calculate per winner amounts
    const perWinner = {
      match3: winners.match3.length ? tier3Amount / winners.match3.length : 0,
      match4: winners.match4.length ? tier4Amount / winners.match4.length : 0,
      match5: winners.match5.length ? totalJackpot / winners.match5.length : 0
    };
    
    // Save draw results
    await supabase
      .from('draws')
      .update({
        winning_numbers: winningNumbers,
        total_prize_pool: prizePool,
        jackpot_amount: winners.match5.length === 0 ? totalJackpot : 0,
        is_published: true
      })
      .eq('id', drawId);
    
    // Save draw entries for winners
    for (const userId of winners.match3) {
      await supabase.from('draw_entries').insert([{
        user_id: userId,
        draw_id: drawId,
        user_numbers: userScores[userId],
        match_type: '3',
        prize_amount: perWinner.match3,
        is_winner: true,
        is_paid: false
      }]);
    }
    
    for (const userId of winners.match4) {
      await supabase.from('draw_entries').insert([{
        user_id: userId,
        draw_id: drawId,
        user_numbers: userScores[userId],
        match_type: '4',
        prize_amount: perWinner.match4,
        is_winner: true,
        is_paid: false
      }]);
    }
    
    for (const userId of winners.match5) {
      await supabase.from('draw_entries').insert([{
        user_id: userId,
        draw_id: drawId,
        user_numbers: userScores[userId],
        match_type: '5',
        prize_amount: perWinner.match5,
        is_winner: true,
        is_paid: false
      }]);
    }
    
    res.json({
      success: true,
      winningNumbers,
      winners: {
        match3: winners.match3.length,
        match4: winners.match4.length,
        match5: winners.match5.length
      },
      prizeDistribution: {
        totalPrizePool: prizePool,
        jackpot: totalJackpot,
        tier4: tier4Amount,
        tier3: tier3Amount,
        perWinner
      }
    });
  } catch (error) {
    console.error('Run draw error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Simulate draw (preview without saving)
router.post('/draws/:id/simulate', authenticateAdmin, async (req, res) => {
  try {
    const { drawType = 'random' } = req.body;
    
    // Get all active subscribers with their scores
    const { data: activeUsers } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('subscription_status', 'active');
    
    if (!activeUsers || activeUsers.length === 0) {
      return res.status(400).json({ error: 'No active users found' });
    }
    
    // Get all scores
    const { data: allScores } = await supabase
      .from('golf_scores')
      .select('user_id, score')
      .in('user_id', activeUsers.map(u => u.user_id));
    
    // Generate winning numbers
    let winningNumbers;
    if (drawType === 'random') {
      winningNumbers = [];
      while (winningNumbers.length < 5) {
        const num = Math.floor(Math.random() * 45) + 1;
        if (!winningNumbers.includes(num)) winningNumbers.push(num);
      }
      winningNumbers.sort((a, b) => a - b);
    } else {
      const scoreFrequency = {};
      allScores?.forEach(s => {
        scoreFrequency[s.score] = (scoreFrequency[s.score] || 0) + 1;
      });
      const sortedScores = Object.entries(scoreFrequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(s => parseInt(s[0]));
      winningNumbers = sortedScores.sort((a, b) => a - b);
    }
    
    // Calculate potential winners
    const userScores = {};
    allScores?.forEach(score => {
      if (!userScores[score.user_id]) userScores[score.user_id] = [];
      userScores[score.user_id].push(score.score);
    });
    
    const winnerCounts = { match3: 0, match4: 0, match5: 0 };
    
    for (const scores of Object.values(userScores)) {
      const matches = scores.filter(s => winningNumbers.includes(s)).length;
      if (matches === 3) winnerCounts.match3++;
      if (matches === 4) winnerCounts.match4++;
      if (matches === 5) winnerCounts.match5++;
    }
    
    const activeCount = activeUsers.length;
    const monthlyFee = 20;
    const prizePool = activeCount * monthlyFee * 0.5;
    
    res.json({
      success: true,
      simulation: {
        winningNumbers,
        activeUsers: activeCount,
        totalPrizePool: prizePool,
        potentialWinners: winnerCounts,
        estimatedPrizes: {
          match3: winnerCounts.match3 ? (prizePool * 0.25) / winnerCounts.match3 : 0,
          match4: winnerCounts.match4 ? (prizePool * 0.35) / winnerCounts.match4 : 0,
          match5: winnerCounts.match5 ? (prizePool * 0.4) / winnerCounts.match5 : 0
        }
      }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Publish draw results
router.post('/draws/:id/publish', authenticateAdmin, async (req, res) => {
  try {
    const { data: draw, error } = await supabase
      .from('draws')
      .update({ is_published: true, published_at: new Date() })
      .eq('id', req.params.id)
      .select()
      .single();
    
    if (error) throw error;
    res.json({ success: true, draw });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all winners
router.get('/winners', authenticateAdmin, async (req, res) => {
  try {
    const { data: winners, error } = await supabase
      .from('draw_entries')
      .select(`
        *,
        profiles:user_id (email, full_name, phone),
        draws:draw_id (draw_date, winning_numbers)
      `)
      .eq('is_winner', true)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    res.json(winners || []);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Verify winner payment
router.put('/winners/:id/verify', authenticateAdmin, async (req, res) => {
  try {
    const { status, admin_notes, transaction_id } = req.body;
    
    const { data: updated, error } = await supabase
      .from('winner_verifications')
      .upsert({
        draw_entry_id: req.params.id,
        status,
        admin_notes,
        transaction_id,
        verified_at: status === 'approved' ? new Date() : null,
        paid_at: status === 'paid' ? new Date() : null
      })
      .select()
      .single();
    
    if (error) throw error;
    
    // Update draw entry paid status
    if (status === 'paid') {
      await supabase
        .from('draw_entries')
        .update({ is_paid: true })
        .eq('id', req.params.id);
    }
    
    res.json({ success: true, winner: updated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all charities (admin)
router.get('/charities', authenticateAdmin, async (req, res) => {
  try {
    const { data: charities, error } = await supabase
      .from('charities')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    res.json(charities || []);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Create charity
router.post('/charities', authenticateAdmin, async (req, res) => {
  try {
    const { name, description, image_url, website, is_featured } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Charity name is required' });
    }
    
    const { data: charity, error } = await supabase
      .from('charities')
      .insert([{ 
        name, 
        description: description || '',
        image_url: image_url || 'https://picsum.photos/400/300',
        website,
        is_featured: is_featured || false,
        total_raised: 0
      }])
      .select()
      .single();
    
    if (error) throw error;
    res.json({ success: true, charity });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update charity
router.put('/charities/:id', authenticateAdmin, async (req, res) => {
  try {
    const { name, description, image_url, website, is_featured, total_raised } = req.body;
    
    const { data: charity, error } = await supabase
      .from('charities')
      .update({ 
        name, 
        description, 
        image_url, 
        website, 
        is_featured,
        total_raised,
        updated_at: new Date()
      })
      .eq('id', req.params.id)
      .select()
      .single();
    
    if (error) throw error;
    res.json({ success: true, charity });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete charity
router.delete('/charities/:id', authenticateAdmin, async (req, res) => {
  try {
    const { error } = await supabase
      .from('charities')
      .delete()
      .eq('id', req.params.id);
    
    if (error) throw error;
    res.json({ success: true, message: 'Charity deleted' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get reports and analytics
router.get('/reports', authenticateAdmin, async (req, res) => {
  try {
    const { type = 'summary', startDate, endDate } = req.query;
    
    // Get date filters
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = { gte: startDate, lte: endDate };
    }
    
    // Get subscription trends
    const { data: subscriptions } = await supabase
      .from('profiles')
      .select('subscription_status, subscription_plan, created_at')
      .order('created_at', { ascending: true });
    
    // Get draw history
    const { data: draws } = await supabase
      .from('draws')
      .select('*')
      .eq('is_published', true)
      .order('draw_date', { ascending: false });
    
    // Get charity contributions
    const { data: charities } = await supabase
      .from('charities')
      .select('name, total_raised, is_featured');
    
    // Get user growth
    const { data: users } = await supabase
      .from('profiles')
      .select('created_at')
      .order('created_at', { ascending: true });
    
    // Calculate monthly growth
    const monthlyGrowth = {};
    users?.forEach(user => {
      const month = new Date(user.created_at).toISOString().slice(0, 7);
      monthlyGrowth[month] = (monthlyGrowth[month] || 0) + 1;
    });
    
    res.json({
      summary: {
        totalSubscriptions: subscriptions?.length || 0,
        activeSubscriptions: subscriptions?.filter(s => s.subscription_status === 'active').length || 0,
        monthlyPlan: subscriptions?.filter(s => s.subscription_plan === 'monthly').length || 0,
        yearlyPlan: subscriptions?.filter(s => s.subscription_plan === 'yearly').length || 0
      },
      draws: draws?.map(d => ({
        date: d.draw_date,
        prizePool: d.total_prize_pool,
        jackpot: d.jackpot_amount,
        winningNumbers: d.winning_numbers
      })),
      charities: charities?.map(c => ({
        name: c.name,
        totalRaised: c.total_raised,
        isFeatured: c.is_featured
      })),
      userGrowth: monthlyGrowth
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;