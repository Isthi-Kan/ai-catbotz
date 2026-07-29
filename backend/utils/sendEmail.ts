import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false, // true for 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendOtpEmail = async (toEmail: string, otp: string, firstName?: string) => {
  const mailOptions = {
    from: `"AI CatBotz" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'AI CatBotz - Verify Your Email Address',
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 520px; margin: 0 auto; padding: 30px; background-color: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px rgba(0,0,0,0.05);">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #2563eb; font-size: 26px; font-weight: 800; margin: 0; letter-spacing: -0.5px;">AI CatBotz</h1>
          <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Account Security Verification</p>
        </div>
        
        <div style="background-color: #f8fafc; padding: 24px; border-radius: 16px; text-align: center; border: 1px solid #f1f5f9;">
          <p style="color: #334155; font-size: 15px; margin-bottom: 16px;">Hello <strong>${firstName || 'User'}</strong>,</p>
          <p style="color: #475569; font-size: 14px; margin-bottom: 20px; line-height: 1.5;">
            Thank you for creating an account with AI CatBotz. Please use the verification code below to complete your registration:
          </p>
          
          <div style="background: linear-gradient(135deg, #2563eb, #3b82f6); padding: 16px 28px; display: inline-block; border-radius: 14px; letter-spacing: 8px; font-size: 32px; font-weight: 800; color: #ffffff; box-shadow: 0 6px 16px rgba(37, 99, 235, 0.25);">
            ${otp}
          </div>
          
          <p style="color: #94a3b8; font-size: 12px; margin-top: 20px; margin-bottom: 0;">
            This verification code is valid for <strong>10 minutes</strong>. If you did not request this code, please ignore this email.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; color: #cbd5e1; font-size: 12px;">
          &copy; ${new Date().getFullYear()} AI CatBotz. All rights reserved.
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

export const sendStatusChangeEmail = async (toEmail: string, status: 'ACTIVE' | 'SUSPENDED', firstName?: string) => {
  const isActive = status === 'ACTIVE';

  const subject = isActive 
    ? 'AI CatBotz - Account Reactivated'
    : 'AI CatBotz - Account Suspended Notice';

  const messageTitle = isActive 
    ? 'Account Reactivated 🎉' 
    : 'Account Suspended ⚠️';

  const messageBody = isActive
    ? `Great news! Your AI CatBotz account has been set to <strong>ACTIVE</strong> by an administrator. You can now log in and access all features as usual.`
    : `Your AI CatBotz account status has been changed to <strong>SUSPENDED</strong> by an administrator. While suspended, you will not be able to log in. Please contact support if you believe this is an error.`;

  const headerColor = isActive ? '#10b981' : '#ef4444';

  const mailOptions = {
    from: `"AI CatBotz" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject,
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 520px; margin: 0 auto; padding: 30px; background-color: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px rgba(0,0,0,0.05);">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: ${headerColor}; font-size: 24px; font-weight: 800; margin: 0;">${messageTitle}</h1>
          <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Account Status Notification</p>
        </div>
        
        <div style="background-color: #f8fafc; padding: 24px; border-radius: 16px; border: 1px solid #f1f5f9;">
          <p style="color: #334155; font-size: 15px; margin-bottom: 16px;">Hello <strong>${firstName || 'User'}</strong>,</p>
          <p style="color: #475569; font-size: 14px; line-height: 1.6; margin-bottom: 0;">
            ${messageBody}
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; color: #cbd5e1; font-size: 12px;">
          &copy; ${new Date().getFullYear()} AI CatBotz. All rights reserved.
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Failed to send status change email:', err);
  }
};

export const sendAccountDeletionEmail = async (toEmail: string, firstName?: string) => {
  const mailOptions = {
    from: `"AI CatBotz" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'AI CatBotz - Account Deletion Notice',
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 520px; margin: 0 auto; padding: 30px; background-color: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px rgba(0,0,0,0.05);">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #dc2626; font-size: 24px; font-weight: 800; margin: 0;">Account Deleted</h1>
          <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Account Termination Notification</p>
        </div>
        
        <div style="background-color: #f8fafc; padding: 24px; border-radius: 16px; border: 1px solid #f1f5f9;">
          <p style="color: #334155; font-size: 15px; margin-bottom: 16px;">Hello <strong>${firstName || 'User'}</strong>,</p>
          <p style="color: #475569; font-size: 14px; line-height: 1.6; margin-bottom: 0;">
            Your AI CatBotz account has been <strong>deleted</strong> by an administrator. All associated data, chats, and tasks have been permanently removed. If you have any questions, please contact support.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; color: #cbd5e1; font-size: 12px;">
          &copy; ${new Date().getFullYear()} AI CatBotz. All rights reserved.
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Failed to send account deletion email:', err);
  }
};


