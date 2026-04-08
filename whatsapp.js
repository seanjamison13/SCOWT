const userSessions = new Map();

const CATEGORY_OPTIONS = ['food', 'retail', 'beauty', 'fitness', 'entertainment'];

function getUserSession(phoneNumber) {
  if (!userSessions.has(phoneNumber)) {
    userSessions.set(phoneNumber, { step: 'initial' });
  }
  return userSessions.get(phoneNumber);
}

function updateUserSession(phoneNumber, data) {
  const session = getUserSession(phoneNumber);
  Object.assign(session, data);
  userSessions.set(phoneNumber, session);
}

async function sendWhatsAppMessage(phoneNumber, message, accessToken, phoneNumberId) {
  const url = `https://graph.facebook.com/v17.0/${phoneNumberId}/messages`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: phoneNumber,
      text: { body: message }
    })
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('WhatsApp API error:', error);
    throw new Error('Failed to send WhatsApp message');
  }

  return response.json();
}

async function handleIncomingMessage(messageData, supabase, accessToken, phoneNumberId) {
  const phoneNumber = messageData.from;
  const messageText = messageData.text.body.toLowerCase().trim();
  const session = getUserSession(phoneNumber);

  let responseMessage = '';

  if (session.step === 'initial') {
    responseMessage = "Hi! Welcome to Scowt 👋\n\nWhat are you looking for?\n\nReply with:\n• Food\n• Retail\n• Beauty\n• Fitness\n• Entertainment";
    updateUserSession(phoneNumber, { step: 'waiting_category' });
  }
  else if (session.step === 'waiting_category') {
    const category = CATEGORY_OPTIONS.find(cat => messageText.includes(cat));

    if (category) {
      updateUserSession(phoneNumber, { step: 'waiting_area', category });
      responseMessage = `Great! You're looking for ${category} deals.\n\nWhich area are you in?`;
    } else {
      responseMessage = "Please choose one of these categories:\n• Food\n• Retail\n• Beauty\n• Fitness\n• Entertainment";
    }
  }
  else if (session.step === 'waiting_area') {
    const area = messageText;
    updateUserSession(phoneNumber, { step: 'initial', area: null, category: null });

    const { data: deals, error } = await supabase
      .from('deals')
      .select('*')
      .eq('active', true)
      .eq('category', session.category)
      .eq('area', area)
      .gte('expiry_date', new Date().toISOString().split('T')[0])
      .order('created_at', { ascending: false });

    if (error) {
      responseMessage = "Sorry, there was an error fetching deals. Please try again.";
    } else if (deals.length === 0) {
      responseMessage = `No ${session.category} deals found in ${area} yet 😔\n\nCheck back soon or try a different area!`;
    } else {
      responseMessage = `🎉 Found ${deals.length} ${session.category} deal${deals.length > 1 ? 's' : ''} in ${area}:\n\n`;

      deals.forEach((deal, index) => {
        responseMessage += `${index + 1}. *${deal.business_name}*\n`;
        responseMessage += `   ${deal.deal_description}\n`;
        responseMessage += `   📞 ${deal.contact_number}\n`;
        responseMessage += `   ⏰ Valid until ${new Date(deal.expiry_date).toLocaleDateString()}\n\n`;
      });

      responseMessage += "Want to search again? Just send me a message!";
    }
  }

  await sendWhatsAppMessage(phoneNumber, responseMessage, accessToken, phoneNumberId);
}

export { handleIncomingMessage };
