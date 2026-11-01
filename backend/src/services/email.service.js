const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        type: 'OAuth2',
        user: process.env.EMAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN,
    },
});

// Verify the connection configuration
transporter.verify((error, success) => {
    if (error) {
        console.error('Error connecting to email server:', error);
    } else {
        console.log('Email server is ready to send messages');
    }
});



const sendEmail = async (to, subject, text, html) => {
    try {
        const info = await transporter.sendMail({
            from: `"Backend Ledger" <${process.env.EMAIL_USER}>`, // sender address
            to, // list of receivers
            subject, // Subject line
            text, // plain text body
            html, // html body
        });

        console.log('Message sent: %s', info.messageId);
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error('Error sending email:', error);
    }
}; 


async function sendRegistrationEmail(userEmail, name) {
    const subject = 'Welcome to Backend Ledger!';

    const text = `Hello ${name},

Thank you for registering at Backend Ledger. We're excited to have you on board!

Best regards,
The Backend Ledger Team`;

    const html = `
        <div style="
            margin: 0;
            padding: 40px 20px;
            background-color: #f4f7fb;
            font-family: Arial, Helvetica, sans-serif;
        ">
            <div style="
                max-width: 600px;
                margin: auto;
                background-color: #ffffff;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
            ">

                <!-- Header -->
                <div style="
                    background: linear-gradient(135deg, #4f46e5, #7c3aed);
                    padding: 30px;
                    text-align: center;
                    color: white;
                ">
                    <h1 style="
                        margin: 0;
                        font-size: 28px;
                    ">
                        Backend Ledger
                    </h1>

                    <p style="
                        margin: 8px 0 0;
                        font-size: 14px;
                        opacity: 0.9;
                    ">
                        Your finances, organized.
                    </p>
                </div>

                <!-- Content -->
                <div style="padding: 35px 30px;">

                    <h2 style="
                        color: #1f2937;
                        margin-top: 0;
                    ">
                        Welcome, ${name}! 👋
                    </h2>

                    <p style="
                        color: #4b5563;
                        font-size: 16px;
                        line-height: 1.6;
                    ">
                        Thank you for registering at
                        <strong style="color: #4f46e5;">
                            Backend Ledger
                        </strong>.
                        We're excited to have you on board!
                    </p>

                    <!-- Highlight box -->
                    <div style="
                        margin: 25px 0;
                        padding: 18px;
                        background-color: #eef2ff;
                        border-left: 4px solid #4f46e5;
                        border-radius: 6px;
                    ">
                        <p style="
                            margin: 0;
                            color: #3730a3;
                            font-size: 15px;
                        ">
                            🎉 Your account has been successfully created.
                        </p>
                    </div>

                    <p style="
                        color: #4b5563;
                        font-size: 15px;
                        line-height: 1.6;
                    ">
                        You can now start using Backend Ledger to manage
                        and keep track of your financial records.
                    </p>

                    <!-- Button -->
                    <div style="
                        text-align: center;
                        margin: 30px 0;
                    ">
                        <a href="#"
                           style="
                               display: inline-block;
                               padding: 13px 28px;
                               background-color: #4f46e5;
                               color: #ffffff;
                               text-decoration: none;
                               border-radius: 7px;
                               font-weight: bold;
                               font-size: 15px;
                           ">
                            Get Started 🚀
                        </a>
                    </div>

                    <p style="
                        color: #6b7280;
                        font-size: 14px;
                        line-height: 1.5;
                    ">
                        If you didn't create this account, you can safely
                        ignore this email.
                    </p>

                </div>

                <!-- Footer -->
                <div style="
                    background-color: #f9fafb;
                    padding: 20px;
                    text-align: center;
                    border-top: 1px solid #e5e7eb;
                ">
                    <p style="
                        margin: 0;
                        color: #9ca3af;
                        font-size: 13px;
                    ">
                        © 2026 Backend Ledger
                    </p>

                    <p style="
                        margin: 6px 0 0;
                        color: #9ca3af;
                        font-size: 12px;
                    ">
                        The Backend Ledger Team
                    </p>
                </div>

            </div>
        </div>
    `;

    await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailureEmail(userEmail, name, amount, reason) {
    const subject = 'Transaction Failed - Backend Ledger';

    const text = `Hello ${name},

Unfortunately, your transaction of ${amount} could not be completed.

Reason: ${reason}

Please review the transaction details and try again.

Best regards,
The Backend Ledger Team`;

    const html = `
        <div style="
            margin: 0;
            padding: 40px 20px;
            background-color: #f4f7fb;
            font-family: Arial, Helvetica, sans-serif;
        ">
            <div style="
                max-width: 600px;
                margin: auto;
                background-color: #ffffff;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
            ">

                <!-- Header -->
                <div style="
                    background: linear-gradient(135deg, #dc2626, #ef4444);
                    padding: 30px;
                    text-align: center;
                    color: white;
                ">
                    <h1 style="margin: 0; font-size: 28px;">
                        Backend Ledger
                    </h1>

                    <p style="
                        margin: 8px 0 0;
                        font-size: 14px;
                        opacity: 0.9;
                    ">
                        Your finances, organized.
                    </p>
                </div>

                <!-- Content -->
                <div style="padding: 35px 30px;">

                    <h2 style="color: #1f2937; margin-top: 0;">
                        Transaction Failed, ${name}!
                    </h2>

                    <p style="
                        color: #4b5563;
                        font-size: 16px;
                        line-height: 1.6;
                    ">
                        Unfortunately, your recent transaction
                        could not be completed.
                    </p>

                    <!-- Highlight box -->
                    <div style="
                        margin: 25px 0;
                        padding: 18px;
                        background-color: #fef2f2;
                        border-left: 4px solid #dc2626;
                        border-radius: 6px;
                    ">
                        <p style="
                            margin: 0;
                            color: #991b1b;
                            font-size: 15px;
                        ">
                            ❌ Transaction of <strong>${amount}</strong> failed.
                        </p>
                        <p style="
                            margin: 10px 0 0;
                            color: #991b1b;
                            font-size: 14px;
                        ">
                            Reason: ${reason}
                        </p>
                    </div>

                    <p style="
                        color: #4b5563;
                        font-size: 15px;
                        line-height: 1.6;
                    ">
                        Please check your account balance and
                        transaction details before trying again.
                        If the amount was deducted, contact your bank
                        or payment provider for assistance.
                    </p>

                    <!-- Button -->
                    <div style="
                        text-align: center;
                        margin: 30px 0;
                    ">
                        <a href="#"
                           style="
                               display: inline-block;
                               padding: 13px 28px;
                               background-color: #dc2626;
                               color: #ffffff;
                               text-decoration: none;
                               border-radius: 7px;
                               font-weight: bold;
                               font-size: 15px;
                           ">
                            Review Transaction
                        </a>
                    </div>

                    <p style="
                        color: #6b7280;
                        font-size: 14px;
                        line-height: 1.5;
                    ">
                        If you continue experiencing issues,
                        please contact our support team.
                    </p>

                </div>

                <!-- Footer -->
                <div style="
                    background-color: #f9fafb;
                    padding: 20px;
                    text-align: center;
                    border-top: 1px solid #e5e7eb;
                ">
                    <p style="
                        margin: 0;
                        color: #9ca3af;
                        font-size: 13px;
                    ">
                        © 2026 Backend Ledger
                    </p>

                    <p style="
                        margin: 6px 0 0;
                        color: #9ca3af;
                        font-size: 12px;
                    ">
                        The Backend Ledger Team
                    </p>
                </div>

            </div>
        </div>
    `;

    await sendEmail(userEmail, subject, text, html);
}





module.exports = {
    sendRegistrationEmail,
    sendRegistrationEmail,
    sendTransactionFailureEmail
}