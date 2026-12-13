// Transparency Plus branded email layout.
// Kept in its own file so upstream changes to email.service.ts merge cleanly.
// Email clients ignore most CSS, so this uses tables and inline styles only.

const BRAND = {
  name: 'Transparency Plus',
  orange: '#c83803',
  charcoal: '#434343',
  ink: '#1d1d1d',
  mute: '#5c5c5c',
  line: '#e6e2df',
  soft: '#f7f4f2',
  website: 'https://transparency.plus',
  address: '4564 Wolf Rd., Western Springs, IL 60558',
  font: "Outfit, 'Segoe UI', Helvetica, Arial, sans-serif",
  // The wordmark as a picture, mail clients don't load the Outfit font. It
  // sits in the top folder, which the sign-in check skips
  wordmark: `${
    process.env.FRONTEND_URL || 'https://social.transparency.plus'
  }/transparency-plus-email-wordmark.png`,
};

// Upstream subjects start with "[Postiz]", the sender name already says who
// it is from
export const brandedSubject = (subject: string) =>
  subject.replace(/^\s*\[Postiz\]\s*/i, '');

export const escapeHtml = (s: string) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// A big, tappable button. Use it in message bodies for the main action.
export const emailButton = (url: string, label: string) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 8px">
  <tr>
    <td bgcolor="${BRAND.orange}" style="border-radius:8px">
      <a href="${url}" target="_blank" data-button="1"
         style="display:inline-block;padding:14px 28px;font-family:${BRAND.font};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px">${escapeHtml(label)}</a>
    </td>
  </tr>
</table>
<p style="margin:12px 0 0;font-size:13px;line-height:1.5;color:${BRAND.mute}">
  Button not working? Paste this link into your browser:<br />
  <a href="${url}" style="color:${BRAND.orange};word-break:break-all">${escapeHtml(url)}</a>
</p>`;

// Give plain links in older message bodies the brand colour.
const styleLinks = (html: string) =>
  html.replace(
    /<a (?![^>]*style=)/g,
    `<a style="color:${BRAND.orange};font-weight:600" `
  );

export const brandedEmail = (opts: {
  subject: string;
  html: string;
  settingsUrl: string;
}) => {
  const subject = escapeHtml(opts.subject);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light only" />
<title>${subject}</title>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background:${BRAND.soft}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${subject}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BRAND.soft}" style="background:${BRAND.soft}">
  <tr>
    <td align="center" style="padding:32px 16px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid ${BRAND.line}">
        <tr><td style="height:8px;line-height:8px;font-size:0;background:${BRAND.orange}">&nbsp;</td></tr>
        <tr>
          <td style="padding:28px 36px 8px">
            <a href="${BRAND.website}" target="_blank" style="text-decoration:none">
              <img src="${BRAND.wordmark}" width="260" height="32" alt="${BRAND.name}" style="display:block;width:260px;height:32px;border:0;outline:none" />
            </a>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 36px 8px;font-family:${BRAND.font}">
            <h1 style="margin:0 0 16px;font-size:26px;line-height:1.25;font-weight:700;color:${BRAND.ink}">${subject}</h1>
            <div style="font-size:16px;line-height:1.65;color:${BRAND.ink}">
              ${styleLinks(opts.html)}
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:28px 36px 32px;font-family:${BRAND.font}">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr><td style="border-top:1px solid ${BRAND.line};padding-top:20px;font-size:13px;line-height:1.6;color:${BRAND.mute}">
                <strong style="color:${BRAND.charcoal}">${BRAND.name}</strong> &middot; Marketing, websites, apps and AI agents for small businesses.<br />
                ${BRAND.address}<br />
                <a href="${opts.settingsUrl}" style="color:${BRAND.mute}">Notification settings</a>
                &nbsp;&middot;&nbsp;
                <a href="${BRAND.website}" style="color:${BRAND.mute}">transparency.plus</a>
              </td></tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
};
