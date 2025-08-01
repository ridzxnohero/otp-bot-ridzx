const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const bot = new TelegramBot('8327077777:AAGCvG8VPUpIYXJ3WNAF5pDlqXGNHNLS53Y', { polling: false });
const CHAT_ID = '-1002804960726';
const API_KEY = 'floFX3xXMiz5mJMQ8SNfEuyie6mTzkaIC6nJgJ4zb2qC93rjeUlj3OuQ6iR9ejYW';
let lastOtpId = null;

async function checkOtp() {
  try {
    const res = await axios.get(`https://api.seven1tel.com/otp/inbox?apikey=API_KEY`);
    const messages = res.data.messages || [];

    if (messages.length === 0) return;

    const latest = messages[0];

    if (latest.id !== lastOtpId) 
      lastOtpId = latest.id;

      const 
        otp, app, country, phone, full_message
       = latest;

      const time = new Date().toISOString().replace('T', ' ').slice(0, 19);
      const flag = getFlagEmoji(country);

      const text = `🔔{flag} country{app} OTP Received...

🔑 Your OTP : otp
🕒 Time :{time}
⚙️ Service : app
🌐 Country :{country} flag
☎️ Number :{phone}`;

      await bot.sendMessage(CHAT_ID, text, {reply_markup: {
          inline_keyboard: [
            [{ text: '📬 Full Message', callback_data: 'show_full' }],
            [{ text: '👤 Owner', url: 'https://t.me/ridzxnhero' }]
          ]
        }
      });

      bot.once('callback_query', query => {
        if (query.data === 'show_full') {
          bot.sendMessage(query.message.chat.id, `💌 Full Message:\n${full_message}`);
        }
      });
    }

  } catch (err) {
    console.error('Error fetching OTP:', err.message);
  }
}

// Emoji bendera dari kode negara
function getFlagEmoji(country) {
  const flags = {
    Afghanistan: '🇦🇫',
    Russia: '🇷🇺',
    Indonesia: '🇮🇩',
    USA: '🇺🇸',
    India: '🇮🇳'
  };
  return flags[country] || '🌐';
}

// Cek setiap 3 detik
setInterval(checkOtp, 3000);