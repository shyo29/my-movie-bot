const { Telegraf } = require('telegraf');
const admin = require('firebase-admin');
const express = require('express');
const fs = require('fs');
const path = require('path');

// Express App Web Server configuration
const app = express();
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Movie Bot is Running Successfully!');
});

// Automatically find Firebase .json key file
const files = fs.readdirSync(__dirname);
const keyFile = files.find(file => file.endsWith('.json') && file !== 'package.json');

if (!keyFile) {
    console.error('Error: Firebase key file (.json) not found in repository!');
    process.exit(1);
}

console.log(Using Firebase Key File: ${keyFile});
const serviceAccount = require(path.join(__dirname, keyFile));

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});
const db = admin.firestore();

// Telegram Bot Setup
const BOT_TOKEN = process.env.BOT_TOKEN;
const bot = new Telegraf(BOT_TOKEN);

// Bot Commands
bot.start((ctx) => ctx.reply('မင်္ဂလာပါဗျာ။ ရုပ်ရှင်ရှာဖွေရေး Bot မှ ကြိုဆိုပါတယ်။ ရုပ်ရှင်အမည်ရိုက်ပြီး ရှာဖွေနိုင်ပါတယ်ဗျာ။'));

bot.on('text', async (ctx) => {
    const movieName = ctx.message.text.trim();
    ctx.reply('ခဏစောင့်ပေးပါဗျာ၊ ရှာဖွေနေပါတယ်...');
    
    try {
        const moviesRef = db.collection('movies');
        const snapshot = await moviesRef.where('title', '==', movieName).get();
        
        if (snapshot.empty) {
            return ctx.reply('စိတ်မရှိပါနဲ့ဗျာ၊ သင်ရှာဖွေနေတဲ့ ရုပ်ရှင်ကို မတွေ့ရှိရသေးပါဘူး။');
        }
        
        snapshot.forEach(doc => {
            const data = doc.data();
            ctx.reply(🎬 ရုပ်ရှင်အမည်: ${data.title}\n🔗 ကြည့်ရှုရန်လင့်ခ်: ${data.link});
        });
    } catch (error) {
        ctx.reply('အမှားအယွင်းတစ်ခု ဖြစ်ပွားခဲ့ပါတယ်ဗျာ။');
    }
});

// Start Web Server & Bot
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(Server running on port ${PORT});
    bot.launch().then(() => console.log('Telegram Bot Started!'));
});
