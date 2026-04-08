# Scowt - Local Deals Discovery Platform Setup Guide

## What You've Built

Scowt is now a complete WhatsApp-based platform with:
- ✅ **Database** - Stores all business deals in Supabase
- ✅ **Business Form** - Simple webpage for businesses to submit deals
- ✅ **WhatsApp Bot** - Automated bot that helps users discover local deals
- ✅ **API** - Backend that connects everything together

---

## Project Structure

```
/project
├── index.js              # Main server (handles API + WhatsApp)
├── whatsapp.js           # WhatsApp bot conversation logic
├── package.json          # Lists all required libraries
├── .env                  # Secret configuration (don't share!)
└── public/
    └── index.html        # Business submission form
```

---

## How It Works

### For Businesses:
1. They visit your website
2. Fill out a simple form with their deal details
3. Deal is saved to the database
4. Deal becomes searchable via WhatsApp instantly

### For Users:
1. They message your WhatsApp bot
2. Bot asks: "What are you looking for?"
3. User picks a category (Food, Retail, etc.)
4. Bot asks: "Which area?"
5. User types their suburb/area
6. Bot returns all matching deals with contact info

---

## What's Left To Do

### 1. Set Up WhatsApp Business API

You need to create a WhatsApp Business account and get your credentials:

**Step-by-step:**

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create a new app (choose "Business" type)
3. Add "WhatsApp" product to your app
4. Go to WhatsApp > Getting Started
5. You'll see:
   - **Phone Number ID** (copy this)
   - **Access Token** (copy this)

6. Update your `.env` file with these values:
   ```
   WHATSAPP_ACCESS_TOKEN=your_actual_access_token
   WHATSAPP_PHONE_NUMBER_ID=your_actual_phone_number_id
   ```

7. Set up the webhook:
   - Deploy your server first (see step 2)
   - In WhatsApp settings, click "Configure Webhooks"
   - Enter your webhook URL: `https://your-domain.com/webhook`
   - Enter verify token: `scowt_verify_token_2024`
   - Subscribe to "messages" events

### 2. Deploy to Vercel (Make It Live)

Your app needs to be on the internet for WhatsApp to reach it.

**Quick deploy:**

1. Create a free account at [Vercel](https://vercel.com)
2. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```
3. From your project folder, run:
   ```bash
   vercel
   ```
4. Follow the prompts (it's very simple)
5. Vercel will give you a live URL like: `https://scowt.vercel.app`

### 3. Test Everything

**Test the business form:**
1. Go to `https://your-domain.com` (or `http://localhost:3000` locally)
2. Fill out a test deal
3. Check if it submits successfully

**Test the API:**
```bash
# Get all deals
curl https://your-domain.com/deals

# Get deals by area
curl https://your-domain.com/deals?area=edenvale

# Get deals by category
curl https://your-domain.com/deals?category=food
```

**Test the WhatsApp bot:**
1. Send any message to your WhatsApp number
2. Bot should reply with category options
3. Reply with "Food"
4. Bot asks for area
5. Reply with an area that has deals
6. Bot returns the deals

---

## Running Locally (For Testing)

1. Make sure all dependencies are installed:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```

3. Your API will be at `http://localhost:3000`
4. Your form will be at `http://localhost:3000`

---

## API Endpoints Reference

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/` | API info and available endpoints |
| POST | `/deals` | Submit a new deal |
| GET | `/deals` | Get all active deals |
| GET | `/deals?area=X` | Filter by area |
| GET | `/deals?category=Y` | Filter by category |
| GET | `/webhook` | WhatsApp verification |
| POST | `/webhook` | Receive WhatsApp messages |

---

## Environment Variables Explained

```env
# Database (already configured)
SUPABASE_URL=...
SUPABASE_ANON_KEY=...

# WhatsApp (you need to fill these in)
WHATSAPP_VERIFY_TOKEN=scowt_verify_token_2024
WHATSAPP_ACCESS_TOKEN=get_from_meta_dashboard
WHATSAPP_PHONE_NUMBER_ID=get_from_meta_dashboard
```

---

## Common Issues & Solutions

**"Cannot find module 'express'"**
- Run: `npm install`

**WhatsApp bot not responding**
- Check your webhook is verified in Meta dashboard
- Check your access token is correct
- Look at server logs for errors

**Deals not saving**
- Check database connection
- Look at browser console for errors
- Check all required fields are filled

**Form not submitting**
- Check the server is running
- Check browser console for errors
- Make sure all fields are filled

---

## Next Steps (After MVP)

1. **Add authentication** - So businesses can edit their own deals
2. **Admin dashboard** - Approve/reject deals before they go live
3. **Payment integration** - Stripe for monthly subscriptions
4. **Analytics** - Track which deals get the most views
5. **WhatsApp templates** - Use official WhatsApp message templates
6. **Deal categories expansion** - Add more specific categories
7. **Deal images** - Let businesses upload photos
8. **Featured deals** - Premium placement for paying businesses

---

## Support Resources

- **WhatsApp Business API Docs**: https://developers.facebook.com/docs/whatsapp
- **Supabase Docs**: https://supabase.com/docs
- **Express.js Docs**: https://expressjs.com
- **Vercel Deployment**: https://vercel.com/docs

---

## Your Database Schema

**Table: deals**
- `id` - Unique identifier
- `business_name` - Name of the business
- `contact_number` - Phone number
- `deal_description` - Full description
- `category` - food/retail/beauty/fitness/entertainment
- `area` - Suburb/area name
- `expiry_date` - When deal expires
- `active` - true/false
- `created_at` - When deal was submitted

---

Good luck with Scowt! 🚀
