function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function verificationCodeEmail({ username, code }: { username: string; code: string }) {
    const safeUsername = escapeHtml(username);
    const safeCode = escapeHtml(code);

    return {
        subject: "Verify your Droplink email",
        text: `Hi ${username},\n\nYour Droplink verification code is: ${code}\n\nThis code expires in 10 minutes. If you didn't create a Droplink account, you can ignore this email.`,
        html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #0f172a; color: #f8fafc; border-radius: 12px;">
                <h1 style="margin: 0 0 12px; font-size: 22px; color: #ffffff;">Verify your email</h1>
                <p style="margin: 0 0 24px; color: #cbd5e1; line-height: 1.5;">
                    Hi <strong>${safeUsername}</strong>, enter this 6-digit code to verify your Droplink email address:
                </p>
                <div style="background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 20px; text-align: center; margin-bottom: 24px;">
                    <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #facc15; font-family: monospace;">${safeCode}</span>
                </div>
                <p style="margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.5;">
                    This code expires in 10 minutes and can only be used once. If you didn't request this, you can safely ignore this email.
                </p>
            </div>
        `,
    };
}

export function passwordResetEmail({ username, resetUrl }: { username: string; resetUrl: string }) {
    const safeUsername = escapeHtml(username);
    const safeUrl = escapeHtml(resetUrl);

    return {
        subject: "Reset your Droplink password",
        text: `Hi ${username},\n\nReset your password by opening this link:\n${resetUrl}\n\nThis link expires in 1 hour. If you didn't request a password reset, you can ignore this email.`,
        html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #0f172a; color: #f8fafc; border-radius: 12px;">
                <h1 style="margin: 0 0 12px; font-size: 22px; color: #ffffff;">Reset your password</h1>
                <p style="margin: 0 0 24px; color: #cbd5e1; line-height: 1.5;">
                    Hi <strong>${safeUsername}</strong>, click the button below to choose a new password for your Droplink account:
                </p>
                <div style="text-align: center; margin-bottom: 24px;">
                    <a href="${safeUrl}" style="display: inline-block; padding: 14px 28px; background: #facc15; color: #0f172a; font-weight: 700; text-decoration: none; border-radius: 10px;">
                        Reset Password
                    </a>
                </div>
                <p style="margin: 0 0 12px; font-size: 13px; color: #94a3b8; line-height: 1.5;">
                    Or copy this link into your browser: <br/>
                    <a href="${safeUrl}" style="color: #60a5fa; word-break: break-all;">${safeUrl}</a>
                </p>
                <p style="margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.5;">
                    This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.
                </p>
            </div>
        `,
    };
}

export function welcomeEmail({ username, dashboardUrl }: { username: string; dashboardUrl: string }) {
    const safeUsername = escapeHtml(username);
    const safeUrl = escapeHtml(dashboardUrl);

    return {
        subject: "Welcome to Droplink!",
        text: `Hi ${username},\n\nWelcome to Droplink! Your link-in-bio page is ready to customize:\n${dashboardUrl}\n\nHappy sharing!`,
        html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #0f172a; color: #f8fafc; border-radius: 12px;">
                <h1 style="margin: 0 0 12px; font-size: 22px; color: #ffffff;">Welcome to Droplink!</h1>
                <p style="margin: 0 0 24px; color: #cbd5e1; line-height: 1.5;">
                    Hi <strong>${safeUsername}</strong>, thanks for joining Droplink. Add your links, pick a theme, and share your page in minutes.
                </p>
                <div style="text-align: center; margin-bottom: 24px;">
                    <a href="${safeUrl}" style="display: inline-block; padding: 14px 28px; background: #facc15; color: #0f172a; font-weight: 700; text-decoration: none; border-radius: 10px;">
                        Open Dashboard
                    </a>
                </div>
            </div>
        `,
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
        html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #0f172a; color: #f8fafc; border-radius: 12px;">
                <h1 style="margin: 0 0 12px; font-size: 22px; color: #ffffff;">Your Pro trial is ending soon</h1>
                <p style="margin: 0 0 24px; color: #cbd5e1; line-height: 1.5;">
                    Hi <strong>${safeUsername}</strong>, your 14-day Pro trial ends in <strong>${daysLeft} day${daysLeft === 1 ? "" : "s"}</strong>.
                </p>
                <div style="text-align: center; margin-bottom: 24px;">
                    <a href="${safeUrl}" style="display: inline-block; padding: 14px 28px; background: #facc15; color: #0f172a; font-weight: 700; text-decoration: none; border-radius: 10px;">
                        View Plans
                    </a>
                </div>
            </div>
        `,
    };
}
