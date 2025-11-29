require("dotenv").config();
const nodemailer = require("nodemailer");
const user = require("../Model/User")
const sendMailer = (email, subject, message) => {
    console.log("email", email);
    console.log("subject", subject);
    console.log("message", message);
    const sender = nodemailer.createTransport({
        host: process.env.SMPT_HOST,
        port: process.env.SMPT_PORT,
        secure: true,
        auth: {
            user: process.env.SMPT_MAIL,
            pass: process.env.SMPT_APP_PASS,
        },
    });

    const composemail = {
        from: process.env.SMPT_MAIL,
        to: user.email,
        subject: subject,
        text: message,
    };
    sender.sendMail(composemail, (error, info) => {
        if (error) {
            console.log(error);
        } else {
            console.log("Email sent: " + info.response);
            return 'Mail sent'
        }
    });
}
module.exports = sendMailer;