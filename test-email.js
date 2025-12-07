const nodemailer = require('nodemailer');
require('dotenv').config();

async function testGmail() {
    console.log('🧪 Testing Gmail configuration...');
    console.log(`Email: ${process.env.GMAIL_EMAIL}`);
    
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_EMAIL,
            pass: process.env.GMAIL_APP_PASSWORD
        }
    });

    try {
        // Verify connection
        await transporter.verify();
        console.log('✅ Gmail connection verified!');
        
        // Send test email
        const info = await transporter.sendMail({
            from: `"Test Bot" <${process.env.GMAIL_EMAIL}>`,
            to: process.env.GMAIL_EMAIL, // Send to yourself
            subject: '✅ Discord Bot Gmail Test',
            text: 'If you received this, Gmail is working with your Discord bot!',
            html: '<h2>✅ Gmail Test Successful!</h2><p>Your Discord bot can now send emails.</p>'
        });
        
        console.log(`✅ Test email sent! Message ID: ${info.messageId}`);
        console.log(`📬 Check your Gmail inbox: https://mail.google.com`);
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.log('\n🔧 Troubleshooting:');
        console.log('1. Enable 2-Step Verification: https://myaccount.google.com/security');
        console.log('2. Generate App Password: https://myaccount.google.com/apppasswords');
        console.log('3. Use 16-character app password, NOT your regular password');
        console.log('4. Make sure .env file has correct values');
    }
}

testGmail();