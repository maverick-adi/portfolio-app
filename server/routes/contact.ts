import { RequestHandler } from "express";
import nodemailer from "nodemailer";
import { ContactFormData, ContactResponse } from "@shared/contact";

// Email configuration - in production, use environment variables
const createTransporter = () => {
  // For development, you can use a service like Gmail, Outlook, or a service like SendGrid
  // This example uses Gmail - you'll need to set up an app password
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'your-email@gmail.com', // Replace with your email
      pass: process.env.EMAIL_PASS || 'your-app-password' // Replace with your app password
    }
  });
};

export const handleContact: RequestHandler = async (req, res) => {
  try {
    const { name, email, subject, message }: ContactFormData = req.body;

    // Validation
    if (!name || !email || !subject || !message) {
      const response: ContactResponse = {
        success: false,
        message: "All fields are required",
        error: "Missing required fields"
      };
      return res.status(400).json(response);
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      const response: ContactResponse = {
        success: false,
        message: "Invalid email format",
        error: "Invalid email"
      };
      return res.status(400).json(response);
    }

    // Create transporter
    const transporter = createTransporter();

    // Email content
    const mailOptions = {
      from: process.env.EMAIL_USER || 'your-email@gmail.com',
      to: process.env.CONTACT_EMAIL || 'your-email@gmail.com', // Your email where you want to receive messages
      subject: `Portfolio Contact: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #6366f1; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #6366f1; margin-top: 0;">Contact Details</h3>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Subject:</strong> ${subject}</p>
          </div>
          
          <div style="background-color: #fff; padding: 20px; border: 1px solid #e9ecef; border-radius: 8px;">
            <h3 style="color: #333; margin-top: 0;">Message</h3>
            <p style="line-height: 1.6; color: #555;">${message.replace(/\n/g, '<br>')}</p>
          </div>
          
          <div style="margin-top: 20px; padding: 15px; background-color: #e7f3ff; border-radius: 8px;">
            <p style="margin: 0; color: #0066cc; font-size: 14px;">
              <strong>Reply to:</strong> ${email}
            </p>
          </div>
        </div>
      `,
      replyTo: email
    };

    // Send email
    await transporter.sendMail(mailOptions);

    const response: ContactResponse = {
      success: true,
      message: "Message sent successfully"
    };

    res.json(response);

  } catch (error) {
    console.error('Contact form error:', error);
    
    const response: ContactResponse = {
      success: false,
      message: "Failed to send message. Please try again later.",
      error: error instanceof Error ? error.message : "Unknown error"
    };

    res.status(500).json(response);
  }
};
