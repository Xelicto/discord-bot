const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// --- Configuration ---
// Gmail transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_EMAIL,
        pass: process.env.GMAIL_APP_PASSWORD
    }
});

// --- Utility: Load and Process HTML Template ---
/**
 * Reads the goat_template.html file and replaces {{variables}} with orderData.
 * @param {object} orderData - The data object from the Discord command.
 * @returns {string} The fully processed HTML content.
 */
function generateGoatEmailHTML(orderData) {
    try {
        // Construct the path to the HTML template file
        const templatePath = path.join(__dirname, 'templates', 'goat_template.html');
        // Read the file content synchronously
        let html = fs.readFileSync(templatePath, 'utf8');

        // Calculate and format the total price
        const shipping = 25.00;
        const total = (orderData.price + shipping).toFixed(2);
        
        // Split the address for multi-line formatting in the template
        const addressLines = orderData.address.split(',').map(part => part.trim());
        const addressLine1 = addressLines[0] || '123 Main St';
        const addressLine2 = addressLines.slice(1).join(', ') || 'Anytown, CA 90210';


        // Define the data replacement map
        const replacements = {
            '{{orderNumber}}': orderData.orderNumber || '41305132',
            '{{imageUrl}}': orderData.imageUrl,
            '{{productName}}': orderData.productName,
            '{{size}}': orderData.size,
            '{{color}}': orderData.color,
            '{{price}}': orderData.price.toFixed(2),
            '{{totalPrice}}': total, // The calculated total price
            '{{lastFourDigits}}': orderData.lastFourDigits || '5654',
            '{{customerName}}': orderData.customerName,
            '{{addressLine1}}': addressLine1,
            '{{addressLine2}}': addressLine2 + '\n' + 'US' // Appending 'US' as seen in the screenshot
        };

        // Replace all placeholders in the HTML
        for (const key in replacements) {
            // Use a global RegExp to replace all occurrences
            const regex = new RegExp(key, 'g');
            html = html.replace(regex, replacements[key]);
        }
        
        return html;

    } catch (error) {
        console.error('❌ Error reading or processing HTML template:', error.message);
        // Fallback or re-throw error to stop email sending
        throw new Error('Could not generate email content.');
    }
}

// --- Send email function ---
async function sendGoatEmail(orderData) {
    try {
        console.log(`📧 Attempting to send email to: ${orderData.recipientEmail}`);
        
        // 1. Generate the content using the loaded template
        const htmlContent = generateGoatEmailHTML(orderData);
        
        const mailOptions = {
            from: `"GOAT" <${process.env.GMAIL_EMAIL}>`,
            to: orderData.recipientEmail,
            subject: `GOAT Order Confirmation #${orderData.orderNumber}`,
            html: htmlContent,
            text: `GOAT Order #${orderData.orderNumber}\nProduct: ${orderData.productName}\nTotal: $${(orderData.price + 25).toFixed(2)}`,
            replyTo: 'no-reply@goatinvoice.com'
        };
        
        console.log('📤 Sending email via Gmail...');
        const info = await transporter.sendMail(mailOptions);
        
        console.log(`✅ Email sent successfully! Message ID: ${info.messageId}`);
        // console.log(`📬 Email preview: https://mail.google.com/mail/u/0/#sent/${info.messageId}`); // Requires proper link parsing
        
        return true;
        
    } catch (error) {
        console.error('❌ Gmail error:', error);
        
        // Common error messages and guidance
        if (error.code === 'EAUTH') {
            console.log('⚠️ Authentication failed. Please check your GMAIL_EMAIL and GMAIL_APP_PASSWORD in your .env file.');
        } else if (error.code === 'EENVELOPE') {
            console.log('⚠️ Invalid recipient email address.');
        } else {
            console.log(`⚠️ An unknown error occurred: ${error.message}`);
        }
        
        return false;
    }
}

module.exports = { sendGoatEmail };