const { Client, GatewayIntentBits, Collection, REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log('╔═══════════════════════════════════════╗');
console.log('║      🚀 GOAT INVOICE BOT              ║');
console.log('╚═══════════════════════════════════════╝\n');

// Verify environment
console.log('🔍 Environment Check:');
console.log(`   TOKEN: ${process.env.TOKEN ? '✅ Loaded' : '❌ MISSING'}`);
console.log(`   CLIENT_ID: ${process.env.CLIENT_ID ? '✅ ' + process.env.CLIENT_ID : '❌ MISSING'}`);
console.log(`   SMTP_EMAIL: ${process.env.SMTP_EMAIL ? '✅ Set' : '❌ Not set'}\n`);

if (!process.env.TOKEN) {
    console.error('❌ ERROR: TOKEN is missing from .env file');
    process.exit(1);
}

if (!process.env.CLIENT_ID) {
    console.error('❌ ERROR: CLIENT_ID is missing from .env file');
    console.log('   Get it from: Discord Dev Portal → Your App → General Information');
    process.exit(1);
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Load commands
client.commands = new Collection();
const commands = [];
const commandsPath = path.join(__dirname, 'commands');

try {
    if (!fs.existsSync(commandsPath)) {
        fs.mkdirSync(commandsPath);
        console.log('📁 Created commands folder');
    }
    
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
    
    console.log(`📂 Found ${commandFiles.length} command file(s):`);
    
    for (const file of commandFiles) {
        try {
            const command = require(`./commands/${file}`);
            if (command.data && command.execute) {
                client.commands.set(command.data.name, command);
                commands.push(command.data.toJSON());
                console.log(`   ✅ /${command.data.name}`);
            }
        } catch (error) {
            console.log(`   ❌ Error loading ${file}:`, error.message);
        }
    }
} catch (error) {
    console.log('⚠️  Error loading commands:', error.message);
}

// Register slash commands
if (commands.length > 0) {
    console.log('\n🔄 Registering slash commands with Discord...');
    
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    
    (async () => {
        try {
            console.log(`   Using CLIENT_ID: ${process.env.CLIENT_ID}`);
            console.log(`   Registering ${commands.length} command(s)...`);
            
            const data = await rest.put(
                Routes.applicationCommands(process.env.CLIENT_ID),
                { body: commands }
            );
            
            console.log(`✅ SUCCESS! Registered ${data.length} command(s)`);
            console.log(`   Commands: ${data.map(cmd => `/${cmd.name}`).join(', ')}`);
            
        } catch (error) {
            console.error('❌ Failed to register commands:', error.message);
            console.log('   Error code:', error.code || 'N/A');
            console.log('   Status:', error.status || 'N/A');
            
            if (error.code === 50001) {
                console.log('   ⚠️  Bot needs to be invited to server first!');
                console.log('   Invite URL:');
                console.log(`   https://discord.com/api/oauth2/authorize?client_id=${process.env.CLIENT_ID}&permissions=277025770560&scope=bot%20applications.commands`);
            }
        }
    })();
} else {
    console.log('⚠️  No commands found to register');
    console.log('   Create command files in commands/ folder');
}

// Bot events
client.once('ready', () => {
    console.log('\n════════════════════════════════════════');
    console.log(`🎉 BOT ONLINE: ${client.user.tag}`);
    console.log(`📡 SERVERS: ${client.guilds.cache.size}`);
    console.log(`🆔 BOT ID: ${client.user.id}`);
    console.log('════════════════════════════════════════\n');
    console.log('✅ Ready! Type / in Discord to see commands');
    console.log('💡 Test with: /test or /goat');
    
    // Set bot status
    client.user.setActivity('/goat | Invoice Bot', { type: 'PLAYING' });
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isCommand()) return;
    
    console.log(`\n📝 Command: /${interaction.commandName}`);
    console.log(`   User: ${interaction.user.tag}`);
    console.log(`   Server: ${interaction.guild?.name || 'DM'}`);
    
    const command = client.commands.get(interaction.commandName);
    
    if (!command) {
        console.log(`   ❌ Command not found in cache`);
        return interaction.reply({ 
            content: '❌ Command not found!', 
            ephemeral: true 
        });
    }
    
    try {
        await command.execute(interaction);
        console.log(`   ✅ Command executed successfully`);
    } catch (error) {
        console.error(`   ❌ Command error:`, error);
        console.error(error.stack);
        
        const errorMsg = '❌ There was an error executing this command!';
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: errorMsg, ephemeral: true });
        } else {
            await interaction.reply({ content: errorMsg, ephemeral: true });
        }
    }
});

// Simple ping/pong for testing
client.on('messageCreate', message => {
    if (message.author.bot) return;
    
    if (message.content.toLowerCase() === 'ping') {
        message.reply('🏓 Pong!');
    }
    
    if (message.content.toLowerCase() === '!status') {
        message.reply(`✅ Bot is online! Commands loaded: ${client.commands.size}`);
    }
});

// Handle errors
client.on('error', error => {
    console.error('❌ Discord Client Error:', error);
});

client.on('warn', warning => {
    console.warn('⚠️  Discord Warning:', warning);
});

// Login
console.log('\n🔑 Attempting to login...');
client.login(process.env.TOKEN)
    .then(() => {
        console.log('✅ Login successful!');
        console.log('⏳ Waiting for ready event...\n');
    })
    .catch(error => {
        console.error('❌ Login failed:', error.message);
        console.log('\n🔧 Common fixes:');
        console.log('1. Token might be wrong/expired');
        console.log('2. Bot not invited to any server');
        console.log('3. Try resetting token at discord.com/developers');
    });