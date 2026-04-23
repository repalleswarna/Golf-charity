import express from 'express';
import { supabase, isSupabaseConnected } from '../server.js';

const router = express.Router();

// Get featured charities
router.get('/featured', async (req, res) => {
  try {
    // If Supabase is not connected, return mock data
    if (!isSupabaseConnected()) {
      console.log('Supabase not connected, returning mock featured charities');
      return res.json([
        { id: '1', name: 'Golf Fore Africa', description: 'Supporting education and clean water in Africa', is_featured: true },
        { id: '2', name: 'First Tee', description: 'Introducing golf to youth from all backgrounds', is_featured: true },
        { id: '4', name: 'Make-A-Wish Foundation', description: 'Creating life-changing wishes for children', is_featured: true }
      ]);
    }
    
    console.log('Fetching featured charities from Supabase...');
    
    const { data: charities, error } = await supabase
      .from('charities')
      .select('*')
      .eq('is_featured', true)
      .order('name');
    
    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }
    
    console.log(`Found ${charities?.length || 0} featured charities`);
    
    // If no featured charities in database, return default ones
    if (!charities || charities.length === 0) {
      console.log('No featured charities found, returning defaults');
      const defaultFeatured = [
        { id: '1', name: 'Golf Fore Africa', description: 'Supporting education and clean water in Africa', is_featured: true },
        { id: '2', name: 'First Tee', description: 'Introducing golf to youth from all backgrounds', is_featured: true },
        { id: '4', name: 'Make-A-Wish Foundation', description: 'Creating life-changing wishes for children', is_featured: true }
      ];
      return res.json(defaultFeatured);
    }
    
    res.json(charities);
  } catch (error) {
    console.error('Fetch featured charities error:', error);
    // Return default featured charities even on error
    res.json([
      { id: '1', name: 'Golf Fore Africa', description: 'Supporting education and clean water in Africa', is_featured: true },
      { id: '2', name: 'First Tee', description: 'Introducing golf to youth from all backgrounds', is_featured: true },
      { id: '4', name: 'Make-A-Wish Foundation', description: 'Creating life-changing wishes for children', is_featured: true }
    ]);
  }
});

// Get all charities
router.get('/', async (req, res) => {
  try {
    // If Supabase is not connected, return mock data
    if (!isSupabaseConnected()) {
      console.log('Supabase not connected, returning mock charities');
      return res.json([
        { id: '1', name: 'Golf Fore Africa', description: 'Supporting education and clean water in Africa', is_featured: true },
        { id: '2', name: 'First Tee', description: 'Introducing golf to youth from all backgrounds', is_featured: true },
        { id: '3', name: 'Environmental Golf', description: 'Sustainable golf course management', is_featured: false },
        { id: '4', name: 'Make-A-Wish Foundation', description: 'Creating life-changing wishes for children', is_featured: true }
      ]);
    }
    
    console.log('Fetching charities from Supabase...');
    
    const { data: charities, error } = await supabase
      .from('charities')
      .select('*')
      .order('is_featured', { ascending: false });
    
    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }
    
    console.log(`Found ${charities?.length || 0} charities`);
    
    // If no charities in database, return default ones
    if (!charities || charities.length === 0) {
      console.log('No charities found, returning defaults');
      const defaultCharities = [
        { id: '1', name: 'Golf Fore Africa', description: 'Supporting education and clean water in Africa', is_featured: true },
        { id: '2', name: 'First Tee', description: 'Introducing golf to youth from all backgrounds', is_featured: true },
        { id: '3', name: 'Environmental Golf', description: 'Sustainable golf course management', is_featured: false },
        { id: '4', name: 'Make-A-Wish Foundation', description: 'Creating life-changing wishes for children', is_featured: true }
      ];
      return res.json(defaultCharities);
    }
    
    res.json(charities);
  } catch (error) {
    console.error('Fetch charities error:', error);
    // Return default charities even on error
    res.json([
      { id: '1', name: 'Golf Fore Africa', description: 'Supporting education and clean water in Africa' },
      { id: '2', name: 'First Tee', description: 'Introducing golf to youth from all backgrounds' },
      { id: '3', name: 'Environmental Golf', description: 'Sustainable golf course management' }
    ]);
  }
});
router.get('/', async (req, res) => {
  try {
    console.log('Fetching charities from Supabase...');
    
    const { data: charities, error } = await supabase
      .from('charities')
      .select('*')
      .order('is_featured', { ascending: false });
    
    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }
    
    console.log(`Found ${charities?.length || 0} charities`);
    
    // If no charities in database, return default ones
    if (!charities || charities.length === 0) {
      console.log('No charities found, returning defaults');
      const defaultCharities = [
        { id: '1', name: 'Golf Fore Africa', description: 'Supporting education and clean water in Africa', is_featured: true },
        { id: '2', name: 'First Tee', description: 'Introducing golf to youth from all backgrounds', is_featured: true },
        { id: '3', name: 'Environmental Golf', description: 'Sustainable golf course management', is_featured: false },
        { id: '4', name: 'Make-A-Wish Foundation', description: 'Creating life-changing wishes for children', is_featured: true }
      ];
      return res.json(defaultCharities);
    }
    
    res.json(charities);
  } catch (error) {
    console.error('Fetch charities error:', error);
    // Return default charities even on error
    res.json([
      { id: '1', name: 'Golf Fore Africa', description: 'Supporting education and clean water in Africa' },
      { id: '2', name: 'First Tee', description: 'Introducing golf to youth from all backgrounds' },
      { id: '3', name: 'Environmental Golf', description: 'Sustainable golf course management' }
    ]);
  }
});

// Get single charity by ID
router.get('/:id', async (req, res) => {
  try {
    // If Supabase is not connected, return mock data for known IDs
    if (!isSupabaseConnected()) {
      const mockCharities = {
        '1': { id: '1', name: 'Golf Fore Africa', description: 'Supporting education and clean water in Africa', is_featured: true },
        '2': { id: '2', name: 'First Tee', description: 'Introducing golf to youth from all backgrounds', is_featured: true },
        '3': { id: '3', name: 'Environmental Golf', description: 'Sustainable golf course management', is_featured: false },
        '4': { id: '4', name: 'Make-A-Wish Foundation', description: 'Creating life-changing wishes for children', is_featured: true }
      };
      
      const charity = mockCharities[req.params.id];
      if (charity) {
        return res.json(charity);
      } else {
        return res.status(404).json({ error: 'Charity not found' });
      }
    }
    
    const { data: charity, error } = await supabase
      .from('charities')
      .select('*')
      .eq('id', req.params.id)
      .single();
    
    if (error) throw error;
    
    if (!charity) {
      return res.status(404).json({ error: 'Charity not found' });
    }
    
    res.json(charity);
  } catch (error) {
    console.error('Fetch charity error:', error);
    res.status(400).json({ error: error.message });
  }
});

export default router;