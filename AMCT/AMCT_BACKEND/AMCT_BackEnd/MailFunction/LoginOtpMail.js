const nodemailer = require("nodemailer");
const generateEmailTemplate = require("./EmailTemplate");

async function sendMailer(
  email,
  subject,
  compImage,
  compName,
  verifydescription,
  type,
  JwtToken,
  randomPassword = ""
) {
  try {
    var extraContent = "";
    if (type === "forgot") {
      extraContent = `
        <p style="text-align: center; margin: 20px 0;">
  <a href="${process.env.Frontend_Xml_Url}/reset-password/${JwtToken}"
    style="
      display: inline-block;
      background-color: #007bff;
      color: white;
      text-decoration: none;
      padding: 10px 20px;
      border-radius: 5px;
      font-weight: bold;
      font-family: sans-serif;
    ">
    Reset Password
  </a>
</p>

      `;
    }
    var subadminPassword = "";
    if (type === "subadmin") {
      subadminPassword = `
        <p style="font-size: 16px;">Here is your temporary password:</p>
        <p style="font-size: 20px; font-weight: bold; color: red;">${randomPassword}</p>
        <p>Please log in and change your password after first login.</p>
      `;
    }


    const mailInfo = generateEmailTemplate(
      compImage,
      compName,
      verifydescription,
      extraContent,
      subadminPassword
    );


    const sender = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_MAIL,
        pass: process.env.SMTP_APP_PASS,
      },
    });


    const composeMail = {
      from: process.env.SMTP_MAIL,
      to: email,
      subject: subject,
      html:
        mailInfo +
        `
        <footer style="margin-top: 20px; text-align: center; font-size: 12px;">
          <p style="text-align: center; background-color: #f6f6f6; padding: 15px;">
            &copy; market maker Rights Reserved.
          </p>
        </footer>
      `,
    };
    const info = await sender.sendMail(composeMail);
    return "Mail sent correctly";
  } catch (error) {
    throw error;
  }
}

module.exports = sendMailer;
