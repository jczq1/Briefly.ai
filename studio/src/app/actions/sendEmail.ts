
'use server';

import { z } from 'zod';
import nodemailer from 'nodemailer';

const sendEmailSchema = z.object({
  to: z.string().email(),
});

type SendEmailInput = z.infer<typeof sendEmailSchema>;

export async function sendTestEmail(input: SendEmailInput) {
  const { to } = sendEmailSchema.parse(input);

  const SENDER_EMAIL = process.env.SENDER_EMAIL;
  const SENDER_PASSWORD = process.env.SENDER_PASSWORD;

  if (!SENDER_EMAIL || !SENDER_PASSWORD) {
    throw new Error('Email sender credentials are not configured in .env');
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: SENDER_EMAIL,
      pass: SENDER_PASSWORD,
    },
  });

  const mailOptions = {
    from: SENDER_EMAIL,
    to: to,
    subject: 'Test Email',
    text: 'Did you receive this Email? From, Briefly AI',
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, message: `Email sent to ${to}` };
  } catch (error) {
    console.error('Failed to send email:', error);
    // In a real app, you'd want more robust error handling and logging
    throw new Error('Failed to send email.');
  }
}
