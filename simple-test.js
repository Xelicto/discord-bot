// Simple test bot
const { Client, GatewayIntentBits } = require('discord.js');
require('dotenv').config();

console.log('🚀 Starting simple test bot...');
console.log('Token exists:', !!process.env.DISCORD_TOKEN);

const client = new Client({ 
    intents: [GatewayIntentBits.Guilds] 
});

client.once('ready', () => {
    console.log(`✅ Bot is ready as ${client.user.tag}!`);
    console.log(`📡 Connected to ${client.guilds.cache.size} guild(s)`);
    process.exit(0); // Exit after showing ready
});

client.on('error', (error) => {
    console.error('❌ Discord error:', error);
});

client.login(process.env.DISCORD_TOKEN)
    .catch(error => {
        console.error('❌ Login failed:', error);
        console.log('\n⚠️  Check:');
        console.log('1. Is token correct in .env?');
        console.log('2. Did you install discord.js?');
        console.log('3. Is the bot invited to server?');
    });