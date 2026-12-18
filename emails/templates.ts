function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function wrapLightEmail(bodyHtml: string): string {
    return `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; width: 100%; box-sizing: border-box; padding: 28px 28px; background: #ffffff; color: #111827; border: 1px solid #e5e7eb; border-radius: 12px;">
            <div style="padding-bottom: 16px; margin-bottom: 20px; border-bottom: 1px solid #f3f4f6;">
                <span style="font-size: 15px; font-weight: 700; letter-spacing: -0.01em; color: #111827;">Droplink</span>
            </div>
            ${bodyHtml}
            <p style="margin: 28px 0 0; padding-top: 16px; border-top: 1px solid #f3f4f6; font-size: 12px; color: #6b7280;">
                Droplink · Simple Link-in-Bio
            </p>
        </div>
    `;
}

export function verificationCodeEmail({ username, code }: { username: string; code: string }) {
    const safeUsername = escapeHtml(username);
    const safeCode = escapeHtml(code);

    return {
        subject: "Verify your Droplink email",
        text: `Hi ${username},\n\nYour Droplink verification code is: ${code}\n\nThis code expires in 10 minutes. If you didn't create a Droplink account, you can ignore this email.`,
        html: wrapLightEmail(`
            <h1 style="margin: 0 0 10px; font-size: 20px; color: #111827;">Verify your email</h1>
            <p style="margin: 0 0 20px; color: #4b5563; font-size: 14px; line-height: 1.5;">
                Hi <strong>${safeUsername}</strong>, enter this 6-digit code to verify your Droplink email address:
            </p>
            <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 18px; text-align: center; margin-bottom: 20px;">
                <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #111827; font-family: monospace;">${safeCode}</span>
            </div>
            <p style="margin: 0; font-size: 13px; color: #6b7280; line-height: 1.5;">
                This code expires in 10 minutes and can only be used once. If you didn't request this, you can safely ignore this email.
            </p>
        `),
    };
}

export function passwordResetEmail({ username, resetUrl }: { username: string; resetUrl: string }) {
    const safeUsername = escapeHtml(username);
    const safeUrl = escapeHtml(resetUrl);

    return {
        subject: "Reset your Droplink password",
        text: `Hi ${username},\n\nReset your password by opening this link:\n${resetUrl}\n\nThis link expires in 1 hour. If you didn't request a password reset, you can ignore this email.`,
        html: wrapLightEmail(`
            <h1 style="margin: 0 0 10px; font-size: 20px; color: #111827;">Reset your password</h1>
            <p style="margin: 0 0 20px; color: #4b5563; font-size: 14px; line-height: 1.5;">
                Hi <strong>${safeUsername}</strong>, click the button below to choose a new password for your Droplink account:
            </p>
            <div style="margin-bottom: 20px;">
                <a href="${safeUrl}" style="display: inline-block; padding: 12px 24px; background: #111827; color: #ffffff; font-weight: 600; font-size: 14px; text-decoration: none; border-radius: 8px;">
                    Reset Password
                </a>
            </div>
            <p style="margin: 0 0 10px; font-size: 13px; color: #6b7280; line-height: 1.5;">
                Or copy this link into your browser:<br/>
                <a href="${safeUrl}" style="color: #2563eb; word-break: break-all;">${safeUrl}</a>
            </p>
            <p style="margin: 0; font-size: 13px; color: #6b7280; line-height: 1.5;">
                This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.
            </p>
        `),
    };
}

export function welcomeEmail({ username, dashboardUrl }: { username: string; dashboardUrl: string }) {
    const safeUsername = escapeHtml(username);
    const safeUrl = escapeHtml(dashboardUrl);

    return {
        subject: "Welcome to Droplink!",
        text: `Hi ${username},\n\nWelcome to Droplink! Your link-in-bio page is ready to customize:\n${dashboardUrl}\n\nHappy sharing!`,
        html: wrapLightEmail(`
            <h1 style="margin: 0 0 10px; font-size: 20px; color: #111827;">Welcome to Droplink!</h1>
            <p style="margin: 0 0 20px; color: #4b5563; font-size: 14px; line-height: 1.5;">
                Hi <strong>${safeUsername}</strong>, thanks for joining Droplink. Add your links, pick a theme, and share your page in minutes.
            </p>
            <div>
                <a href="${safeUrl}" style="display: inline-block; padding: 12px 24px; background: #111827; color: #ffffff; font-weight: 600; font-size: 14px; text-decoration: none; border-radius: 8px;">
                    Open Dashboard
                </a>
            </div>
        `),
    };
}

export function trialEndingEmail({
    username,
    daysLeft,
    upgradeUrl,
}: {
    username: string;
    daysLeft: number;
    upgradeUrl: string;
}) {
    const safeUsername = escapeHtml(username);
    const safeUrl = escapeHtml(upgradeUrl);

    return {
        subject: `Your Droplink Pro trial ends in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`,
        text: `Hi ${username},\n\nYour Droplink Pro trial ends in ${daysLeft} day(s). Manage your plan here:\n${upgradeUrl}`,
        html: wrapLightEmail(`
            <h1 style="margin: 0 0 10px; font-size: 20px; color: #111827;">Your Pro trial is ending soon</h1>
            <p style="margin: 0 0 20px; color: #4b5563; font-size: 14px; line-height: 1.5;">
                Hi <strong>${safeUsername}</strong>, your Pro trial ends in <strong>${daysLeft} day${daysLeft === 1 ? "" : "s"}</strong>. Upgrade to keep your Pro features active.
            </p>
            <div>
                <a href="${safeUrl}" style="display: inline-block; padding: 12px 24px; background: #111827; color: #ffffff; font-weight: 600; font-size: 14px; text-decoration: none; border-radius: 8px;">
                    View Plans
                </a>
            </div>
        `),
    };
}
