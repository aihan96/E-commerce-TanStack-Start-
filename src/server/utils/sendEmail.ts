import nodemailer, { Transporter } from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";
import { m } from "~/paraglide/messages";
import { getLocale } from "~/paraglide/runtime";

// Set up the transporter configuration
const transporter: Transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST, // Replace with your SMTP server
  port: Number(process.env.SMTP_PORT), // SMTP port (465 for secure, 587 for TLS)
  secure: process.env.SMTP_SECURE === "true", // Use TLS (true for port 465)
  auth: {
    user: process.env.SMTP_USER, // Your email
    pass: process.env.SMTP_PASS, // Your email password or app-specific password
  },
});

// Define the email options
const mailOptions = {
  from: process.env.SMTP_USER, // Sender's email
  to: process.env.SMTP_USER, // List of recipients
  // text: "This is a test email sent using Node.js and TypeScript.", // Plain text body
} as SMTPTransport.Options;

const getRegistrationEmailOptions = (url: string, to: string) => ({
  ...mailOptions,
  to,
  subject: m["emailTemplate.accountConfirmation"](),
  html: `<b>${m["emailTemplate.activateAccountLink"]()} <a href='${url}' target="_blank">LINK</a></b>`,
});

const getForgottenPasswordEmailOptions = (url: string, to: string) => ({
  ...mailOptions,
  to,
  subject: m["emailTemplate.forgottenPassword"](),
  html: `<b>${m["emailTemplate.passwordRecoverLink"]()} <a href='${url}' target="_blank">LINK</a></b>`,
});

export const verifyEmailTransporter = async () => await transporter.verify();

// Send the email
export const transporterSendMail = async (
  mailOptions: SMTPTransport.Options,
) => {
  const verify = await verifyEmailTransporter();
  if (!verify) return false;
  const res = await transporter.sendMail(mailOptions);
  if (res.rejected?.length) {
    console.error("Error sending email:", res.rejected);
    return false;
  } else {
    console.log("Email sent successfully:", res.response);
    return true;
  }
};

export const sendRegistrationEmail = async ({
  link,
  urlOrigin,
  to,
}: {
  link: string;
  urlOrigin: string;
  to: string;
}) => {
  const locale = getLocale();
  const url = `${urlOrigin}/${locale}${link}`;
  return await transporterSendMail(getRegistrationEmailOptions(url, to));
};

export const sendForgottenPasswordEmail = async ({
  link,
  urlOrigin,
  to,
}: {
  link: string;
  urlOrigin: string;
  to: string;
}) => {
  const locale = getLocale();
  const url = `${urlOrigin}/${locale}${link}`;
  return await transporterSendMail(getForgottenPasswordEmailOptions(url, to));
};
