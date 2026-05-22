const nodemailer = require('nodemailer');
require('dotenv').config();

// OOP-ENCAPSULATION: The transporter variable is kept private to this module scope,
// hiding implementation details from the rest of the application.
let transporter;

const setupEmail = async () => {
  // If real credentials are provided in .env, use them
  if (process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your_email@gmail.com') {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    console.log("Using Real Email Mode (Gmail)");
  } else {
    // Fallback to Ethereal Email for Dev/Test mode
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log("-----------------------------------------");
    console.log("📩 EMAIL DEV MODE: Using Ethereal Email");
    console.log("Note: Real emails will NOT be sent.");
    console.log("-----------------------------------------");
  }
};

setupEmail();

/**
 * OOP-ABSTRACTION: This function abstracts the complexity of email formatting,
 * SMTP configuration, and template rendering.
 */
exports.sendWelcomeEmail = async (email, name) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Team" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Welcome to SkillBridge! 🚀',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h1 style="color: #2e67f8;">Welcome to SkillBridge, ${name}!</h1>
          <p>We're thrilled to have you on board. Our AI-powered platform is ready to help you thrive.</p>
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Next Steps:</strong></p>
            <ul>
              <li>Complete your profile to boost AI matching</li>
              <li>Post your first job or browse opportunities</li>
              <li>Explore the AI Inflection dashboard</li>
            </ul>
          </div>

        
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${email}`);
    if (nodemailer.getTestMessageUrl(info)) {
      console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

exports.sendLoginEmail = async (email, name) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Security" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'New Login to your SkillBridge Account 🛡️',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 20px; border: 1px solid #f1f5f9; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #2e67f8;">Welcome back, ${name}!</h2>
          <p>We noticed a new login to your SkillBridge account just now.</p>
          <p style="background: #f8fafc; padding: 12px; border-radius: 8px; font-size: 13px; color: #64748b;">
            If this was you, you can safely ignore this email. We're just keeping your account secure!
          </p>
          <p>Ready to get back to work? Click below to go to your dashboard:</p>
          <a href="http://localhost:3000/dashboard" style="display: inline-block; background-color: #2e67f8; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600;">Go to Dashboard</a>
          <br><br>
          <p style="font-size: 12px; color: #94a3b8;">
            If you didn't log in, please secure your account immediately by resetting your password.
          </p>
          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 20px 0;">
          <p style="font-size: 12px; color: #64748b;">Best regards,<br>The SkillBridge Security Team</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Login notification sent to ${email}`);
    if (nodemailer.getTestMessageUrl(info)) {
      console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
  } catch (error) {
    console.error('Error sending login email:', error);
  }
};

exports.sendOTPEmail = async (email, name, otp) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Security" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Reset OTP - SkillBridge 🔑',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #2e67f8;">Reset Your Password</h2>
          <p>Hello ${name},</p>
          <p>We received a request to reset your password. Use the code below to proceed. This code is valid for 10 minutes.</p>
          <div style="background: #f8fafc; padding: 24px; border-radius: 8px; text-align: center; margin: 20px 0; border: 1px dashed #2e67f8;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #2e67f8;">${otp}</span>
          </div>
          <p style="font-size: 13px; color: #64748b;">
            If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
          </p>
          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 20px 0;">
          <p style="font-size: 12px; color: #64748b;">Best regards,<br>The SkillBridge Security Team</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${email}`);
    if (nodemailer.getTestMessageUrl(info)) {
      console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
  } catch (error) {
    console.error('Error sending OTP email:', error);
  }
};

exports.sendAcceptanceEmail = async (email, freelancerName, jobTitle, clientName) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `🎉 Congratulations! You've been accepted for "${jobTitle}"`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 600px;">
          <h1 style="color: #10b981; margin-bottom: 4px;">🌟 You Got the Job!</h1>
          <p style="font-size: 16px;">Hi <strong>${freelancerName}</strong>,</p>
          <p>Great news! <strong>${clientName}</strong> has reviewed your proposal and decided to move forward with you for the following project:</p>
          <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 16px 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 18px; font-weight: 700; color: #065f46;">${jobTitle}</p>
          </div>
          <p>This project is now listed under your <strong>Active Projects</strong> on your dashboard.</p>
          <a href="http://localhost:3000/dashboard" style="display: inline-block; background-color: #10b981; color: white; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; margin-top: 8px;">View Dashboard</a>
          <p style="margin-top: 24px; font-size: 13px; color: #64748b;">Best of luck with the project! We're rooting for you.<br><strong>The SkillBridge Team</strong></p>
        </div>
      `,
    };
    const info = await transporter.sendMail(mailOptions);
    console.log(`Acceptance email sent to ${email}`);
    if (nodemailer.getTestMessageUrl(info)) {
      console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
  } catch (error) {
    console.error('Error sending acceptance email:', error);
  }
};

exports.sendRejectionEmail = async (email, freelancerName, jobTitle) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Update on your application for "${jobTitle}"`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #334155; margin-bottom: 4px;">Application Update</h2>
          <p style="font-size: 16px;">Hi <strong>${freelancerName}</strong>,</p>
          <p>Thank you for applying to the following project on SkillBridge:</p>
          <div style="background: #fff7ed; border-left: 4px solid #f59e0b; padding: 16px 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 17px; font-weight: 700; color: #92400e;">${jobTitle}</p>
          </div>
          <p>After careful consideration, the client has decided to move forward with another candidate at this time.</p>
          <p style="color: #64748b;">Don't be discouraged — there are many more opportunities waiting for you. Keep your profile updated and keep applying!</p>
          <a href="http://localhost:3000/browse-jobs" style="display: inline-block; background-color: #6366f1; color: white; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; margin-top: 8px;">Browse More Jobs</a>
          <p style="margin-top: 24px; font-size: 13px; color: #64748b;">Best of luck on your journey,<br><strong>The SkillBridge Team</strong></p>
        </div>
      `,
    };
    const info = await transporter.sendMail(mailOptions);
    console.log(`Rejection email sent to ${email}`);
    if (nodemailer.getTestMessageUrl(info)) {
      console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
  } catch (error) {
    console.error('Error sending rejection email:', error);
  }
};

exports.sendReportInternalEmail = async (adminEmail, reportData) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge System" <${process.env.EMAIL_USER}>`,
      to: adminEmail,
      subject: `🚩 New User Report: ${reportData.reason}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #fca5a5; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #dc2626;">New Report Filed</h2>
          <p>An administrative report has been filed against a user.</p>
          <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #fee2e2;">
            <p><strong>Reported User:</strong> ${reportData.reportedName} (ID: ${reportData.reportedId})</p>
            <p><strong>Reporter:</strong> ${reportData.reporterName} (ID: ${reportData.reporterId})</p>
            <p><strong>Reason:</strong> ${reportData.reason}</p>
            <p><strong>Details:</strong> ${reportData.description || 'No additional details provided.'}</p>
          </div>
          <a href="http://localhost:3000/admin" style="display: inline-block; background-color: #dc2626; color: white; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: 700;">Review in Admin Portal</a>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);
    console.log(`Internal report email sent to admin: ${adminEmail}`);
  } catch (error) {
    console.error('Error sending internal report email:', error);
  }
};

exports.sendReportWarningEmail = async (userEmail, userName, reason) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Safety" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: `Important: A report has been filed regarding your account`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #475569;">Safety & Policy Update</h2>
          <p>Hello <strong>${userName}</strong>,</p>
          <p>This is a formal notification that our administrative team has received a report regarding your recent activity on the SkillBridge platform.</p>
          <div style="background: #fff7ed; border-left: 4px solid #f59e0b; padding: 16px 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0;"><strong>Issue Reported:</strong> ${reason}</p>
          </div>
          <p>Please ensure that your interactions and profile content strictly adhere to the SkillBridge <a href="#">Terms of Service</a> and <a href="#">Community Guidelines</a>.</p>
          <p style="color: #64748b; font-size: 13px;">Our team is currently reviewing the report. No further action is required from you at this time, but further violations may lead to temporary or permanent account suspension.</p>
          <p style="margin-top: 24px; font-size: 13px; color: #64748b;">Best regards,<br><strong>SkillBridge Trust & Safety Team</strong></p>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);
    console.log(`Warning email sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending warning email:', error);
  }
};

exports.sendBanEmail = async (email, name) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Safety" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Important: Your SkillBridge Account has been suspended 🚫',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #fca5a5; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #dc2626;">Account Suspension Notice</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>We are writing to inform you that your SkillBridge account has been suspended due to a violation of our community guidelines or terms of service.</p>
          <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #fee2e2;">
            <p style="margin: 0; color: #991b1b;"><strong>Current Status:</strong> Banned (Administrative Lock)</p>
          </div>
          <p>While your account is suspended, you will not be able to log in, post gigs, or interact with other users on the platform.</p>
          <p style="color: #64748b; font-size: 13px;">If you believe this is a mistake, you may reply to this email to file an appeal with our Trust & Safety Team.</p>
          <p style="margin-top: 24px; font-size: 13px; color: #64748b;">Regards,<br><strong>SkillBridge Trust & Safety Team</strong></p>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);
    console.log(`Ban notification sent to ${email}`);
  } catch (error) {
    console.error('Error sending ban email:', error);
  }
};

exports.sendUnbanEmail = async (email, name) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Team" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Good News: Your SkillBridge Account has been restored! ✅',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #10b981;">Account Restored</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>We are pleased to inform you that your SkillBridge account has been reinstated. You can now log back into the platform and resume your activities.</p>
          <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #dcfce7;">
            <p style="margin: 0; color: #166534;"><strong>Current Status:</strong> Active (Fully Restored)</p>
          </div>
          <a href="http://localhost:3000/login" style="display: inline-block; background-color: #2e67f8; color: white; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: 700;">Login to SkillBridge</a>
          <p style="margin-top: 24px; font-size: 13px; color: #64748b;">Welcome back!<br><strong>The SkillBridge Team</strong></p>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);
    console.log(`Unban notification sent to ${email}`);
  } catch (error) {
    console.error('Error sending unban email:', error);
  }
};
exports.sendPaymentSuccessEmail = async (email, name, amount, serviceName) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Finance" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Payment Successful! ✅ - SkillBridge',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #10b981;">Payment Confirmed</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>This is a confirmation that your payment for <strong>${serviceName}</strong> has been processed successfully.</p>
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e2e8f0;">
            <p style="margin: 0; font-size: 14px; color: #64748b;">Amount Paid:</p>
            <p style="margin: 4px 0 0 0; font-size: 24px; font-weight: 700; color: #1e293b;">LKR ${amount.toLocaleString()}</p>
          </div>
          <p>The freelancer has been notified and your chat is now unlocked. You can now coordinate with them to start the project.</p>
          <a href="http://localhost:3000/dashboard" style="display: inline-block; background-color: #2e67f8; color: white; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; margin-top: 8px;">View Your Jobs</a>
          <p style="margin-top: 24px; font-size: 12px; color: #64748b;">If you didn't authorize this transaction, please contact our support team immediately.</p>
          <p style="margin-top: 12px; font-size: 12px; color: #64748b;">Best regards,<br><strong>SkillBridge Finance Team</strong></p>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);
    console.log(`Payment success email sent to ${email}`);
  } catch (error) {
    console.error('Error sending payment success email:', error);
  }
};

exports.sendGigRemovalEmail = async (email, freelancerName, gigTitle, reason) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Moderation" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Notice: Your gig "${gigTitle}" has been removed`,
      html: `
            <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #fca5a5; border-radius: 12px; max-width: 600px;">
                <h2 style="color: #dc2626;">Gig Removal Notification</h2>
                <p>Hello <strong>${freelancerName}</strong>,</p>
                <p>We are writing to inform you that your gig active on SkillBridge has been removed by our moderation team.</p>
                <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 16px 20px; border-radius: 8px; margin: 20px 0;">
                    <p style="margin: 0; color: #991b1b;"><strong>Gig Title:</strong> ${gigTitle}</p>
                    <p style="margin: 8px 0 0 0; color: #991b1b;"><strong>Reason for Removal:</strong> ${reason}</p>
                </div>
                <p style="color: #64748b; font-size: 13px;">If you have questions regarding this action or would like to appeal, please contact our support team.</p>
                <p style="margin-top: 24px; font-size: 13px; color: #64748b;">Regards,<br><strong>SkillBridge Trust & Safety Team</strong></p>
            </div>
        `,
    };
    await transporter.sendMail(mailOptions);
    console.log(`Gig removal email sent to ${email}`);
  } catch (error) {
    console.error('Error sending gig removal email:', error);
  }
};

exports.sendDeactivationEmail = async (email, name) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Team" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your SkillBridge Account has been deactivated ⏸️',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #64748b;">Account Deactivated</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>As per your request, your SkillBridge account has been successfully deactivated.</p>
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #475569;"><strong>Current Status:</strong> Deactivated (Hidden from Public)</p>
          </div>
          <p>Your profile is no longer visible to other users, and you will not receive matching notifications while your account is in this state.</p>
          <p style="color: #64748b; font-size: 13px;">If you ever wish to return, you can reactivate your account by contacting our support team or attempting to log in.</p>
          <p style="margin-top: 24px; font-size: 13px; color: #64748b;">We hope to see you again soon!<br><strong>The SkillBridge Team</strong></p>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);
    console.log(`Deactivation email sent to ${email}`);
  } catch (error) {
    console.error('Error sending deactivation email:', error);
  }
};

exports.sendDeletionEmail = async (email, name) => {
  try {
    if (!transporter) await setupEmail();
    const mailOptions = {
      from: `"SkillBridge Team" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Goodbye from SkillBridge 💔',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 24px; border: 1px solid #fecaca; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #dc2626;">Account Successfully Deleted</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>We're writing to confirm that your SkillBridge account has been deleted as requested.</p>
          <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #fee2e2;">
            <p style="margin: 0; color: #991b1b;"><strong>Status:</strong> Permanently Closed</p>
          </div>
          <p>We're sad to see you go. All your personal data has been flagged for removal from our active production systems, and you will no longer receive any communications from us.</p>
          <p style="color: #64748b; font-size: 13px;">Thank you for being a part of our community. We wish you the very best in your future professional endeavors.</p>
          <p style="margin-top: 24px; font-size: 13px; color: #64748b;">Farewell,<br><strong>The SkillBridge Team</strong></p>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);
    console.log(`Deletion email sent to ${email}`);
  } catch (error) {
    console.error('Error sending deletion email:', error);
  }
};
