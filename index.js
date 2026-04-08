import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import { handleIncomingMessage } from './whatsapp.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const WHATSAPP_VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'scowt_verify_token_2024';
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

app.post('/deals', async (req, res) => {
  try {
    const { business_name, contact_number, deal_description, category, area, expiry_date } = req.body;

    if (!business_name || !contact_number || !deal_description || !category || !area || !expiry_date) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['business_name', 'contact_number', 'deal_description', 'category', 'area', 'expiry_date']
      });
    }

    const validCategories = ['food', 'retail', 'beauty', 'fitness', 'entertainment'];
    if (!validCategories.includes(category.toLowerCase())) {
      return res.status(400).json({
        error: 'Invalid category',
        validCategories
      });
    }

    const { data, error } = await supabase
      .from('deals')
      .insert([{
        business_name,
        contact_number,
        deal_description,
        category: category.toLowerCase(),
        area: area.toLowerCase(),
        expiry_date,
        active: true
      }])
      .select();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Deal submitted successfully!',
      deal: data[0]
    });

  } catch (error) {
    console.error('Error submitting deal:', error);
    res.status(500).json({
      error: 'Failed to submit deal',
      details: error.message
    });
  }
});

app.get('/deals', async (req, res) => {
  try {
    const { area, category } = req.query;

    let query = supabase
      .from('deals')
      .select('*')
      .eq('active', true)
      .gte('expiry_date', new Date().toISOString().split('T')[0])
      .order('created_at', { ascending: false });

    if (area) {
      query = query.eq('area', area.toLowerCase());
    }

    if (category) {
      query = query.eq('category', category.toLowerCase());
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      count: data.length,
      deals: data
    });

  } catch (error) {
    console.error('Error fetching deals:', error);
    res.status(500).json({
      error: 'Failed to fetch deals',
      details: error.message
    });
  }
});

app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === WHATSAPP_VERIFY_TOKEN) {
    console.log('✅ Webhook verified');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

app.post('/webhook', async (req, res) => {
  try {
    const body = req.body;

    if (body.object === 'whatsapp_business_account') {
      for (const entry of body.entry) {
        for (const change of entry.changes) {
          if (change.value.messages && change.value.messages[0]) {
            const message = change.value.messages[0];

            if (message.type === 'text') {
              await handleIncomingMessage(
                message,
                supabase,
                WHATSAPP_ACCESS_TOKEN,
                WHATSAPP_PHONE_NUMBER_ID
              );
            }
          }
        }
      }
      res.sendStatus(200);
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    console.error('Webhook error:', error);
    res.sendStatus(500);
  }
});

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Scowt API',
    endpoints: {
      'POST /deals': 'Submit a new deal',
      'GET /deals': 'Get all active deals',
      'GET /deals?area=edenvale': 'Filter deals by area',
      'GET /deals?category=food': 'Filter deals by category',
      'GET /deals?area=edenvale&category=food': 'Filter by both area and category',
      'GET /webhook': 'WhatsApp webhook verification',
      'POST /webhook': 'WhatsApp webhook for incoming messages'
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Scowt API running on http://localhost:${PORT}`);
  console.log(`📊 Database connected to Supabase`);
  console.log(`📱 WhatsApp webhook ready at /webhook`);
});
