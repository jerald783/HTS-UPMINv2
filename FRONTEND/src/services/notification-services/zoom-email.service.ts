// import { Injectable } from '@angular/core';
// import { Observable, switchMap } from 'rxjs';
// import { EmailService } from './email.service';
// import { UserService } from '../UserServices/user.service';

// interface DetailRow {
//   label: string;
//   value: string;
//   highlight?: boolean;
// }

// interface EmailCardOptions {
//   variant: 'light' | 'dark';
//   accent: string;
//   badgeBg: string;
//   badgeText: string;
//   badge: string;
//   eyebrow: string;
//   title: string;
//   greeting?: string;
//   message: string;
//   rows: DetailRow[];
//   note?: string;
//   signOff?: string;
//   footer: string;
// }

// @Injectable({
//   providedIn: 'root',
// })
// export class ZoomEmailService {
//   constructor(
//     private emailService: EmailService,
//     private userService: UserService,
//   ) {}

//   sendZoomRequestEmail(form: any): Observable<any> {
//     const topic = form.activityName || 'Zoom Meeting';
//     const requester = form.requesterName || 'User';
//     const schedule = form.endDate
//       ? `${form.startDate || ''} – ${form.endDate}`
//       : form.startDate || 'N/A';
//     const time =
//       form.timeStart || form.timeEnd
//         ? `${form.timeStart || ''} – ${form.timeEnd || ''}`.replace(/^ – | – $/g, '')
//         : 'N/A';

//     const baseRows: DetailRow[] = [
//       { label: 'Meeting Topic', value: topic, highlight: true },
//       { label: 'Setup Type', value: form.setupType || 'N/A' },
//       { label: 'Schedule', value: schedule },
//       { label: 'Time', value: time },
//       { label: 'Office', value: form.officeUnitProject || 'N/A' },
//     ];

//     return this.userService.getZoomRecipients().pipe(
//       switchMap((agents: string[]) => {
//         const payload = {
//           to: form.requesterEmail,
//           subject: `Zoom Request Submitted – ${topic}`,
//           body: this.renderEmailCard({
//             variant: 'light',
//             accent: '#2563eb',
//             badgeBg: '#dbeafe',
//             badgeText: '#1d4ed8',
//             badge: 'Submitted',
//             eyebrow: 'Zoom Schedule Confirmation',
//             title: topic,
//             greeting: `Hi ${requester},`,
//             message: 'Your Zoom meeting request has been submitted. Our IT team will review and process it shortly.',
//             rows: baseRows,
//             note: 'You will receive another email once your request is approved or updated.',
//             signOff: 'IT Support Team',
//             footer: 'Automated confirmation • Requester Copy',
//           }),
//           agents: agents.filter((email) => email !== form.requesterEmail),
//           agentSubject: `New Zoom Request – ${topic}`,
//           agentBody: this.renderEmailCard({
//             variant: 'dark',
//             accent: '#059669',
//             badgeBg: '#064e3b',
//             badgeText: '#34d399',
//             badge: 'New Request',
//             eyebrow: 'Internal Zoom Request',
//             title: topic,
//             message: 'A new Zoom schedule request has been submitted for review.',
//             rows: [
//               ...baseRows,
//               { label: 'Requester', value: requester },
//               { label: 'Email', value: form.requesterEmail || 'N/A' },
//               { label: 'Description', value: form.zoomDescription || '-' },
//               { label: 'Additional Info', value: form.additionalDetails || '-' },
//             ],
//             note: 'Please review, approve, and schedule this session in the admin system.',
//             footer: 'Internal Zoom Notification • IT Department',
//           }),
//         };

//         return this.emailService.sendEmail(payload);
//       }),
//     );
//   }

//   private renderRows(rows: DetailRow[], isDark: boolean): string {
//     const labelColor = isDark ? '#94a3b8' : '#64748b';
//     const valueColor = isDark ? '#f1f5f9' : '#0f172a';
//     const highlightColor = isDark ? '#34d399' : '#0f172a';
//     const border = isDark ? 'border-bottom: 1px solid #334155;' : 'border-bottom: 1px solid #e2e8f0;';

//     return rows
//       .map((row, i) => {
//         const borderStyle = i < rows.length - 1 ? border : '';
//         const valueStyle = row.highlight
//           ? `color: ${highlightColor}; font-weight: 700;`
//           : `color: ${valueColor}; font-weight: 500;`;

//         return `
//           <tr>
//             <td class="m-label" style="padding: 10px 14px; font-size: 13px; color: ${labelColor}; width: 135px; vertical-align: top; ${borderStyle}">
//               ${row.label}
//             </td>
//             <td class="m-value" style="padding: 10px 14px; font-size: 13px; word-break: break-word; ${valueStyle} ${borderStyle}">
//               ${row.value}
//             </td>
//           </tr>`;
//       })
//       .join('');
//   }

//   private renderEmailCard(opt: EmailCardOptions): string {
//     const isDark = opt.variant === 'dark';
//     const pageBg = isDark ? '#0f172a' : '#f8fafc';
//     const cardBg = isDark ? '#1e293b' : '#ffffff';
//     const cardBorder = isDark ? '#334155' : '#e2e8f0';
//     const boxBg = isDark ? '#0f172a' : '#f8fafc';
//     const titleColor = isDark ? '#f8fafc' : '#0f172a';
//     const textColor = isDark ? '#cbd5e1' : '#475569';
//     const greetingColor = isDark ? '#f1f5f9' : '#1e293b';
//     const eyebrowColor = isDark ? '#94a3b8' : '#64748b';
//     const footerColor = isDark ? '#64748b' : '#94a3b8';

//     return `<!DOCTYPE html>
// <html lang="en">
// <head>
//   <meta charset="UTF-8">
//   <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   <title>${opt.title}</title>
//   <style type="text/css">
//     @media only screen and (max-width: 600px) {
//       .m-wrap { padding: 14px 10px !important; }
//       .m-card { width: 100% !important; border-radius: 10px !important; }
//       .m-body { padding: 20px 16px !important; }
//       .m-col { display: block !important; width: 100% !important; text-align: left !important; }
//       .m-badge { display: block !important; width: 100% !important; text-align: left !important; padding-top: 10px !important; }
//       .m-label { display: block !important; width: 100% !important; box-sizing: border-box !important; padding: 10px 12px 2px !important; border-bottom: none !important; }
//       .m-value { display: block !important; width: 100% !important; box-sizing: border-box !important; padding: 0 12px 10px !important; }
//     }
//   </style>
// </head>
// <body style="margin: 0; padding: 0; background-color: ${pageBg}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
//   <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: ${pageBg};">
//     <tr>
//       <td class="m-wrap" align="center" style="padding: 32px 16px;">
//         <table role="presentation" class="m-card" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: ${cardBg}; border: 1px solid ${cardBorder}; border-radius: 12px; overflow: hidden;">
//           <tr>
//             <td style="height: 4px; background-color: ${opt.accent}; font-size: 0; line-height: 0;">&nbsp;</td>
//           </tr>
//           <tr>
//             <td class="m-body" style="padding: 28px;">
//               <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
//                 <tr>
//                   <td class="m-col" valign="middle">
//                     <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: ${eyebrowColor};">${opt.eyebrow}</div>
//                     <h1 style="margin: 4px 0 0; font-size: 20px; line-height: 26px; font-weight: 700; color: ${titleColor}; word-break: break-word;">${opt.title}</h1>
//                   </td>
//                   <td class="m-badge" valign="middle" align="right">
//                     <span style="display: inline-block; padding: 6px 12px; border-radius: 9999px; background-color: ${opt.badgeBg}; color: ${opt.badgeText}; font-size: 12px; font-weight: 700;">${opt.badge}</span>
//                   </td>
//                 </tr>
//               </table>

//               ${opt.greeting ? `<p style="margin: 0 0 10px; font-size: 15px; line-height: 22px; color: ${greetingColor};">${opt.greeting}</p>` : ''}
//               <p style="margin: 0 0 22px; font-size: 14px; line-height: 22px; color: ${textColor};">${opt.message}</p>

//               <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid ${cardBorder}; border-radius: 8px; background-color: ${boxBg}; margin-bottom: 20px;">
//                 ${this.renderRows(opt.rows, isDark)}
//               </table>

//               ${opt.note ? `<p style="margin: 0 0 22px; padding: 12px 14px; background-color: ${boxBg}; border-left: 3px solid ${opt.accent}; border-radius: 4px; font-size: 13px; line-height: 20px; color: ${textColor};">${opt.note}</p>` : ''}
//               ${opt.signOff ? `<p style="margin: 0; font-size: 14px; line-height: 21px; color: ${textColor};">Best regards,<br><strong style="color: ${titleColor};">${opt.signOff}</strong></p>` : ''}
//             </td>
//           </tr>
//           <tr>
//             <td style="padding: 14px 20px; background-color: ${boxBg}; border-top: 1px solid ${cardBorder}; font-size: 12px; color: ${footerColor}; text-align: center;">
//               ${opt.footer}
//             </td>
//           </tr>
//         </table>
//       </td>
//     </tr>
//   </table>
// </body>
// </html>`;
//   }
// }

import { Injectable } from '@angular/core';
import { EMPTY, Observable, switchMap } from 'rxjs';
import { EmailService } from './email.service';
import { UserService } from '../UserServices/user.service';

interface DetailRow {
  label: string;
  value: string;
  highlight?: boolean;
}

interface EmailCardOptions {
  variant: 'light' | 'dark';
  accent: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  badge: string;
  eyebrow: string;
  title: string;
  greeting?: string;
  message: string;
  rows: DetailRow[];
  note?: string;
  signOff?: string;
  footer: string;
}

@Injectable({
  providedIn: 'root',
})
export class ZoomEmailService {
  constructor(
    private emailService: EmailService,
    private userService: UserService,
  ) {}

  sendZoomRequestEmail(form: any): Observable<any> {
    if (!form?.requesterEmail) {
      console.error('Cannot send Zoom request email: requesterEmail is missing.');
      return EMPTY;
    }

    const topic = form.activityName || 'Zoom Meeting';
    const requester = form.requesterName || 'User';

    const startDate = form.startDate || '';
    const endDate = form.endDate || '';
    const schedule =
      startDate && endDate && startDate !== endDate
        ? `${startDate} – ${endDate}`
        : startDate || endDate || 'N/A';

    const time =
      form.timeStart || form.timeEnd
        ? `${form.timeStart || ''} – ${form.timeEnd || ''}`.replace(/^ – | – $/g, '')
        : 'N/A';

    const baseRows: DetailRow[] = [
      { label: 'Meeting Topic', value: topic, highlight: true },
      { label: 'Setup Type', value: form.setupType || 'N/A' },
      { label: 'Schedule', value: schedule },
      { label: 'Time', value: time },
      { label: 'Office', value: form.officeUnitProject || 'N/A' },
    ];

    const requesterEmailNormalized = form.requesterEmail.trim().toLowerCase();

    return this.userService.getZoomRecipients().pipe(
      switchMap((agents: string[]) => {
        const filteredAgents = (agents || []).filter(
          (email) => email && email.trim().toLowerCase() !== requesterEmailNormalized,
        );

        const payload = {
          to: form.requesterEmail,
          subject: `Zoom Request Submitted – ${topic}`,
          body: this.renderEmailCard({
            variant: 'light',
            accent: '#014421',
            badgeBg: '#ecfdf5',
            badgeText: '#014421',
            badgeBorder: '#a7f3d0',
            badge: 'Submitted',
            eyebrow: 'Zoom Schedule Confirmation',
            title: topic,
            greeting: `Hi ${requester},`,
            message:
              'Your Zoom meeting request has been submitted. Our IT team will review and process it shortly.',
            rows: baseRows,
            note: 'You will receive another email once your request is approved or updated.',
            signOff: 'IT Support Team',
            footer: 'Automated confirmation • Requester Copy',
          }),
          agents: filteredAgents,
          agentSubject: `New Zoom Request – ${topic}`,
          agentBody: this.renderEmailCard({
            variant: 'dark',
            accent: '#10b981',
            badgeBg: '#064e3b',
            badgeText: '#34d399',
            badgeBorder: '#047857',
            badge: 'New Request',
            eyebrow: 'Internal Zoom Request',
            title: topic,
            message: 'A new Zoom schedule request has been submitted for review.',
            rows: [
              ...baseRows,
              { label: 'Requester', value: requester },
              { label: 'Email', value: form.requesterEmail || 'N/A' },
              { label: 'Description', value: form.zoomDescription || '-' },
              { label: 'Additional Info', value: form.additionalDetails || '-' },
            ],
            note: 'Please review, approve, and schedule this session in the admin system.',
            footer: 'Internal Zoom Notification • IT Department',
          }),
        };

        return this.emailService.sendEmail(payload);
      }),
    );
  }

  private renderRows(rows: DetailRow[], isDark: boolean): string {
    const labelColor = isDark ? '#94a3b8' : '#64748b';
    const valueColor = isDark ? '#f1f5f9' : '#0f172a';
    const highlightColor = isDark ? '#34d399' : '#0f172a';
    const borderColor = isDark ? '#334155' : '#e2e8f0';

    return rows
      .map((row, i) => {
        const isLast = i === rows.length - 1;
        const borderStyle = isLast ? '' : `border-bottom: 1px solid ${borderColor};`;
        const valueStyle = row.highlight
          ? `color: ${highlightColor}; font-weight: 700;`
          : `color: ${valueColor}; font-weight: 500;`;
        const valueClass = isLast ? 'm-value-last' : 'm-value';

        return `
          <tr>
            <td class="m-label" style="padding: 11px 14px; font-size: 13px; color: ${labelColor}; width: 135px; vertical-align: top; ${borderStyle}">
              ${this.escapeHtml(row.label)}
            </td>
            <td class="${valueClass}" style="padding: 11px 14px; font-size: 13px; word-break: break-word; ${valueStyle} ${borderStyle}">
              ${this.escapeHtml(row.value)}
            </td>
          </tr>`;
      })
      .join('');
  }

  private renderEmailCard(opt: EmailCardOptions): string {
    const isDark = opt.variant === 'dark';
    const pageBg = isDark ? '#0f172a' : '#f8fafc';
    const cardBg = isDark ? '#1e293b' : '#ffffff';
    const cardBorder = isDark ? '#334155' : '#e2e8f0';
    const boxBg = isDark ? '#0f172a' : '#f8fafc';
    const titleColor = isDark ? '#f8fafc' : '#0f172a';
    const textColor = isDark ? '#cbd5e1' : '#475569';
    const greetingColor = isDark ? '#f1f5f9' : '#0f172a';
    const eyebrowColor = isDark ? '#94a3b8' : '#64748b';
    const signOffColor = isDark ? '#cbd5e1' : '#334155';
    const footerColor = isDark ? '#64748b' : '#94a3b8';
    const maxWidth = isDark ? 580 : 560;

    return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>${this.escapeHtml(opt.title)}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style type="text/css">
    body, table, td, a {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    body {
      margin: 0 !important;
      padding: 0 !important;
      width: 100% !important;
      background-color: ${pageBg};
    }
    @media only screen and (max-width: 600px) {
      .m-wrap { padding: 16px 10px !important; }
      .m-card { width: 100% !important; border-radius: 10px !important; }
      .m-body { padding: 20px 18px !important; }
      .m-col { display: block !important; width: 100% !important; text-align: left !important; }
      .m-badge { display: block !important; width: 100% !important; text-align: left !important; padding-top: 10px !important; }
      .m-label {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        padding: 10px 14px 2px !important;
        border-bottom: none !important;
        font-size: 11px !important;
        text-transform: uppercase !important;
        letter-spacing: 0.04em !important;
      }
      .m-value {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        padding: 0 14px 10px !important;
        font-size: 14px !important;
      }
      .m-value-last {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        padding: 0 14px 12px !important;
        font-size: 14px !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: ${pageBg}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${textColor};">
  <!-- Preheader Preview Text -->
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all;">
    ${this.escapeHtml(opt.badge)}: ${this.escapeHtml(opt.message)}
  </div>

  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: ${pageBg};">
    <tr>
      <td class="m-wrap" align="center" valign="top" style="padding: 32px 16px;">
        <!--[if mso]>
        <table role="presentation" align="center" border="0" cellspacing="0" cellpadding="0" width="${maxWidth}">
        <tr>
        <td>
        <![endif]-->
        <table role="presentation" class="m-card" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: ${maxWidth}px; width: 100%; background-color: ${cardBg}; border: 1px solid ${cardBorder}; border-radius: 12px; overflow: hidden;">
          <!-- Top Accent Bar -->
          <tr>
            <td style="height: 4px; background-color: ${opt.accent}; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td class="m-body" style="padding: 28px 28px 24px 28px;">
              <!-- Responsive Header Row -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
                <tr>
                  <td class="m-col" valign="top" style="padding-right: 12px;">
                    <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: ${eyebrowColor};">
                      ${this.escapeHtml(opt.eyebrow)}
                    </div>
                    <h1 style="margin: 4px 0 0; font-size: 20px; line-height: 26px; font-weight: 700; color: ${titleColor}; word-break: break-word;">
                      ${this.escapeHtml(opt.title)}
                    </h1>
                  </td>
                  <td class="m-badge" valign="top" align="right" style="white-space: nowrap;">
                    <span style="display: inline-block; padding: 5px 12px; border-radius: 9999px; background-color: ${opt.badgeBg}; color: ${opt.badgeText}; border: 1px solid ${opt.badgeBorder}; font-size: 12px; font-weight: 700; line-height: 16px;">
                      ${this.escapeHtml(opt.badge)}
                    </span>
                  </td>
                </tr>
              </table>

              ${
                opt.greeting
                  ? `<p style="margin: 0 0 10px; font-size: 15px; line-height: 22px; color: ${greetingColor}; font-weight: 500;">${this.escapeHtml(opt.greeting)}</p>`
                  : ''
              }
              <p style="margin: 0 0 22px; font-size: 14px; line-height: 22px; color: ${textColor};">
                ${this.escapeHtml(opt.message)}
              </p>

              <!-- Details Table -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid ${cardBorder}; border-radius: 10px; background-color: ${boxBg}; margin-bottom: 20px; border-collapse: separate; border-spacing: 0;">
                ${this.renderRows(opt.rows, isDark)}
              </table>

              ${
                opt.note
                  ? `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: ${opt.signOff ? '22px' : '0'};">
                      <tr>
                        <td style="padding: 12px 14px; background-color: ${boxBg}; border-left: 3px solid ${opt.accent}; border-radius: 6px; font-size: 13px; line-height: 20px; color: ${textColor};">
                          ${this.escapeHtml(opt.note)}
                        </td>
                      </tr>
                    </table>`
                  : ''
              }

              ${
                opt.signOff
                  ? `<p style="margin: 0; font-size: 14px; line-height: 21px; color: ${signOffColor};">
                      Best regards,<br>
                      <strong style="color: ${titleColor};">${this.escapeHtml(opt.signOff)}</strong>
                    </p>`
                  : ''
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="m-body" style="padding: 14px 20px; background-color: ${boxBg}; border-top: 1px solid ${cardBorder}; font-size: 12px; line-height: 18px; color: ${footerColor}; text-align: center;">
              ${this.escapeHtml(opt.footer)}
            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td>
        </tr>
        </table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  private escapeHtml(value: string): string {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}