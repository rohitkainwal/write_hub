//! keeping both mail bodies here so every mail we send looks the same

const wrapper = (heading, message, buttonText, link, token, note) => `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #f9f9f9;">
  <h2 style="color: #047857; text-align: center;">${heading}</h2>

  <p style="font-size: 16px; color: #555;">${message}</p>

  <div style="text-align: center; margin: 30px 0;">
    <a href="${link}"
       style="padding: 12px 25px; background-color: #059669; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
       ${buttonText}
    </a>
  </div>

  <p style="font-size: 14px; color: #888; text-align: center;">
    Or copy this token manually if the button doesn't work: <br/>
    <strong style="word-break: break-all;">${token}</strong>
  </p>

  <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;"/>
  <p style="font-size: 12px; color: #999; text-align: center;">${note}</p>
</div>`;

export const verificationEmail = (email, link, token) =>
  wrapper(
    "Verify Your Email",
    `Hi <strong>${email}</strong>!<br/>Thanks for joining WriteHub. Please verify your email address by clicking the button below.`,
    "Verify Email",
    link,
    token,
    "This verification link expires in 10 minutes. If you did not sign up, you can ignore this mail."
  );

export const resetPasswordEmail = (email, link, token) =>
  wrapper(
    "Reset Your Password",
    `Hi <strong>${email}</strong>!<br/>We got a request to reset your password. Click the button below to set a new one.`,
    "Reset Password",
    link,
    token,
    "This reset link expires in 10 minutes. If you did not request it, your password is still safe."
  );
