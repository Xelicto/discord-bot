const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { sendGoatEmail } = require('../email/sender');
const { v4: uuidv4 } = require('uuid');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('goat')
        .setDescription('Create a GOAT invoice email')
        .addStringOption(option =>
            option.setName('email')
                .setDescription('Email to send the receipt to')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('product')
                .setDescription('Product name (ex. Hell Star Hoodie)')
                .setRequired(true))
        .addNumberOption(option =>
            option.setName('price')
                .setDescription('Product price (ex. 400)')
                .setRequired(true)
                .setMinValue(1))
        .addStringOption(option =>
            option.setName('customer')
                .setDescription('Customer Name')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('size')
                .setDescription('Size (ex. Medium, Large, Small)')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('color')
                .setDescription('Color (ex. Black, White, Red)')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('address')
                .setDescription('Shipping address (1314 Street Rd, TownVille, Cleveland, Ohio) Use format')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('image')
                .setDescription('Product image URL')
                .setRequired(true)),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        // Get all options
        const recipientEmail = interaction.options.getString('email');
        const productName = interaction.options.getString('product');
        const price = interaction.options.getNumber('price');
        const customerName = interaction.options.getString('customer');
        const size = interaction.options.getString('size');
        const color = interaction.options.getString('color');
        const address = interaction.options.getString('address');
        const imageUrl = interaction.options.getString('image');

        // Validate email
        if (!recipientEmail.includes('@') || !recipientEmail.includes('.')) {
            return await interaction.editReply({
                content: 'Please enter a valid email address!',
                ephemeral: true
            });
        }

        // Create order data
        const orderData = {
            recipientEmail,
            customerName,
            productName,
            sku: `GOAT-${uuidv4().slice(0, 8).toUpperCase()}`,
            size,
            color,
            price,
            address,
            imageUrl: imageUrl || 'https://images.stockx.com/images/Air-Jordan-1-Retro-High-OG-University-Blue.jpg',
            orderNumber: `GOAT-${Date.now().toString().slice(-8)}`,
            orderDate: new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }),
            lastFourDigits: Math.floor(1000 + Math.random() * 9000).toString()
        };

        try {
            console.log(`🔄 Processing order for: ${customerName}`);
            
            // Send email
            const success = await sendGoatEmail(orderData);

            if (success) {
                // Success embed
                const embed = new EmbedBuilder()
                    .setColor("#313338")
                    .setDescription(`your **free** receipt has been sent to \`${recipientEmail}\``)
                    .setFooter({ 
                        text: 'discord.gg/pNt2AxuvHt - property of /resellers'
                    })
                    .setTimestamp();

                await interaction.editReply({
                    embeds: [embed],
                    ephemeral: true
                });

                // Optional: Send public notification
                await interaction.channel.send({
                    embeds: [new EmbedBuilder()
                        .setColor("#313338")
                        .setDescription(`${interaction.user.tag} just generated a \`GOAT\` receipt`)
                        .setTimestamp()]
                        
                });

            } else {
                await interaction.editReply({
                    content: 'Your email failed to send, please reach out to xel.',
                    ephemeral: true
                });
            }

        } catch (error) {
            console.error('Command error:', error);
            await interaction.editReply({
                content: `❌ Error: ${error.message}`,
                ephemeral: true
            });
        }
    }
};