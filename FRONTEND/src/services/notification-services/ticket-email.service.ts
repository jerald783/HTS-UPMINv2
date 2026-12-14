

// import { Injectable } from '@angular/core';
// import { Observable, switchMap } from 'rxjs';
// import { EmailService } from './email.service';
// import { UserService } from '../UserServices/user.service';

// interface DetailRow {
//   label: string;
//   value: string;
//   highlight?: boolean;
// }

// interface EmailCardConfig {
//   accentColor: string;
//   badgeBg: string;
//   badgeText: string;
//   badgeLabel: string;
//   eyebrow: string;
//   title: string;
//   recipientName?: string;
//   intro: string;
//   rows: DetailRow[];
//   note?: string;
//   signOff?: string;
//   footer: string;
// }

// @Injectable({
//   providedIn: 'root',
// })
// export class TicketEmailService {
//   constructor(
//     private emailService: EmailService,
//     private userService: UserService,
//   ) {}

//   sendUserCredentialsEmail(user: any) {
//     if (!user?.email) return;

//     const payload = {
//       to: user.email,
//       subject: 'Your Account Credentials',
//       body: this.renderCustomerCard({
//         accentColor: '#2563eb',
//         badgeBg: '#dbeafe',
//         badgeText: '#1d4ed8',
//         badgeLabel: 'New Account',
//         eyebrow: 'Account Setup',
//         title: 'Login Credentials',
//         recipientName: user.name || 'User',
//         intro: 'Your account has been created. Use the credentials below to access the Wi-Fi service.',
//         rows: [
//           { label: 'Username', value: user.username || 'N/A', highlight: true },
//           { label: 'Password', value: user.password || 'N/A', highlight: true },
//         ],
//         note: 'Keep these credentials secure and change your password if prompted.',
//         signOff: 'IT Support Team',
//         footer: 'Automated notification • IT Support',
//       }),
//     };

//     this.emailService.sendEmail(payload).subscribe();
//   }

//   sendTicketNotification(form: any): Observable<any> {
//     const ticketNo = form.ticketNumber || 'N/A';
//     const name = form.fullName || 'Customer';
//     const priority = form.PriorityLevel || 'N/A';
//     const topic = form.HelpTopic || 'N/A';
//     const details = form.details || 'N/A';

//     return this.userService.getAgents().pipe(
//       switchMap((agents: string[]) => {
//         const payload = {
//           to: form.email,
//           subject: `Ticket Confirmation – #${ticketNo}`,
//           body: this.renderCustomerCard({
//             accentColor: '#2563eb',
//             badgeBg: '#dbeafe',
//             badgeText: '#1d4ed8',
//             badgeLabel: 'Received',
//             eyebrow: 'Support Confirmation',
//             title: `Ticket #${ticketNo}`,
//             recipientName: name,
//             intro: 'We have received your support request. Our IT team will review it and follow up as soon as possible.',
//             rows: [
//               { label: 'Ticket Number', value: `#${ticketNo}`, highlight: true },
//               { label: 'Priority', value: priority },
//               { label: 'Help Topic', value: topic },
//             ],
//             note: 'Save your ticket number for reference and follow-ups.',
//             signOff: 'IT Support Team',
//             footer: 'Automated confirmation • Customer Copy',
//           }),
//           agents,
//           agentSubject: `New Ticket – #${ticketNo}`,
//           agentBody: this.renderAgentCard({
//             accentColor: '#dc2626',
//             badgeBg: '#450a0a',
//             badgeText: '#f87171',
//             badgeLabel: priority,
//             eyebrow: 'Internal Helpdesk Alert',
//             title: `Ticket #${ticketNo}`,
//             intro: 'A new support ticket has been submitted and needs review and assignment.',
//             rows: [
//               { label: 'Ticket', value: `#${ticketNo}`, highlight: true },
//               { label: 'Requestor', value: name },
//               { label: 'Email', value: form.email || 'N/A' },
//               { label: 'Priority', value: priority, highlight: true },
//               { label: 'Help Topic', value: topic },
//               { label: 'Details', value: details },
//             ],
//             note: 'Log in to the Helpdesk System to review and assign this ticket.',
//             footer: 'Internal Helpdesk Notification • IT Department',
//           }),
//         };

//         return this.emailService.sendEmail(payload);
//       }),
//     );
//   }

//   private renderRows(rows: DetailRow[], isDark: boolean): string {
//     const labelColor = isDark ? '#94a3b8' : '#64748b';
//     const valueColor = isDark ? '#f1f5f9' : '#0f172a';
//     const borderColor = isDark ? '#334155' : '#e2e8f0';

//     return rows
//       .map((row, idx) => {
//         const isLast = idx === rows.length - 1;
//         const borderStyle = isLast ? '' : `border-bottom: 1px solid ${borderColor};`;
//         const valStyle = row.highlight
//           ? `color: ${isDark ? '#fbbf24' : '#0f172a'}; font-weight: 700;`
//           : `color: ${valueColor}; font-weight: 500;`;

//         return `
//           <tr>
//             <td style="padding: 10px 14px; font-size: 13px; color: ${labelColor}; ${borderStyle} width: 130px; vertical-align: top;">
//               ${row.label}
//             </td>
//             <td style="padding: 10px 14px; font-size: 13px; ${valStyle} ${borderStyle} word-break: break-word;">
//               ${row.value}
//             </td>
//           </tr>`;
//       })
//       .join('');
//   }

//   private renderCustomerCard(cfg: EmailCardConfig): string {
//     return `
// <!DOCTYPE html>
// <html lang="en">
// <head>
//   <meta charset="UTF-8">
//   <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   <title>${cfg.title}</title>
// </head>
// <body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
//   <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 32px 16px;">
//     <tr>
//       <td align="center">
//         <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
//           <tr>
//             <td style="height: 4px; background-color: ${cfg.accentColor}; font-size: 0; line-height: 0;">&nbsp;</td>
//           </tr>
//           <tr>
//             <td style="padding: 28px;">
//               <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
//                 <tr>
//                   <td valign="middle">
//                     <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b;">
//                       ${cfg.eyebrow}
//                     </div>
//                     <h1 style="margin: 4px 0 0 0; font-size: 20px; line-height: 28px; font-weight: 700; color: #0f172a;">
//                       ${cfg.title}
//                     </h1>
//                   </td>
//                   <td valign="middle" align="right">
//                     <span style="display: inline-block; padding: 6px 12px; border-radius: 9999px; background-color: ${cfg.badgeBg}; color: ${cfg.badgeText}; font-size: 12px; font-weight: 700;">
//                       ${cfg.badgeLabel}
//                     </span>
//                   </td>
//                 </tr>
//               </table>

//               ${
//                 cfg.recipientName
//                   ? `<p style="margin: 0 0 10px 0; font-size: 15px; line-height: 22px; color: #1e293b;">Hi ${cfg.recipientName},</p>`
//                   : ''
//               }
//               <p style="margin: 0 0 22px 0; font-size: 14px; line-height: 22px; color: #475569;">
//                 ${cfg.intro}
//               </p>

//               <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid #e2e8f0; border-radius: 8px; background-color: #f8fafc; margin-bottom: 20px;">
//                 ${this.renderRows(cfg.rows, false)}
//               </table>

//               ${
//                 cfg.note
//                   ? `<p style="margin: 0 0 22px 0; padding: 12px 14px; background-color: #f8fafc; border-left: 3px solid ${cfg.accentColor}; border-radius: 4px; font-size: 13px; line-height: 20px; color: #475569;">${cfg.note}</p>`
//                   : ''
//               }

//               ${
//                 cfg.signOff
//                   ? `<p style="margin: 0; font-size: 14px; line-height: 21px; color: #334155;">Best regards,<br><strong style="color: #0f172a;">${cfg.signOff}</strong></p>`
//                   : ''
//               }
//             </td>
//           </tr>
//           <tr>
//             <td style="padding: 14px 28px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
//               ${cfg.footer}
//             </td>
//           </tr>
//         </table>
//       </td>
//     </tr>
//   </table>
// </body>
// </html>`;
//   }

//   private renderAgentCard(cfg: EmailCardConfig): string {
//     return `
// <!DOCTYPE html>
// <html lang="en">
// <head>
//   <meta charset="UTF-8">
//   <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   <title>${cfg.title}</title>
// </head>
// <body style="margin: 0; padding: 0; background-color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0;">
//   <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0f172a; padding: 32px 16px;">
//     <tr>
//       <td align="center">
//         <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 580px; background-color: #1e293b; border: 1px solid #334155; border-radius: 12px; overflow: hidden;">
//           <tr>
//             <td style="height: 4px; background-color: ${cfg.accentColor}; font-size: 0; line-height: 0;">&nbsp;</td>
//           </tr>
//           <tr>
//             <td style="padding: 28px;">
//               <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 18px;">
//                 <tr>
//                   <td valign="middle">
//                     <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #94a3b8;">
//                       ${cfg.eyebrow}
//                     </div>
//                     <h2 style="margin: 4px 0 0 0; font-size: 20px; line-height: 26px; font-weight: 700; color: #f8fafc;">
//                       ${cfg.title}
//                     </h2>
//                   </td>
//                   <td valign="middle" align="right">
//                     <span style="display: inline-block; padding: 6px 12px; border-radius: 9999px; background-color: ${cfg.badgeBg}; color: ${cfg.badgeText}; font-size: 12px; font-weight: 700;">
//                       ${cfg.badgeLabel}
//                     </span>
//                   </td>
//                 </tr>
//               </table>

//               <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 21px; color: #cbd5e1;">
//                 ${cfg.intro}
//               </p>

//               <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid #334155; border-radius: 8px; background-color: #0f172a; margin-bottom: 20px;">
//                 ${this.renderRows(cfg.rows, true)}
//               </table>

//               ${
//                 cfg.note
//                   ? `<p style="margin: 0; padding: 12px 14px; background-color: #0f172a; border-left: 3px solid ${cfg.accentColor}; border-radius: 4px; font-size: 13px; line-height: 20px; color: #cbd5e1;">${cfg.note}</p>`
//                   : ''
//               }
//             </td>
//           </tr>
//           <tr>
//             <td style="padding: 14px 28px; background-color: #0f172a; border-top: 1px solid #334155; font-size: 12px; color: #64748b; text-align: center;">
//               ${cfg.footer}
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
import { Observable, switchMap } from 'rxjs';
import { EmailService } from './email.service';
import { UserService } from '../UserServices/user.service';

interface DetailRow {
  label: string;
  value: string;
  highlight?: boolean;
  monospace?: boolean;
}

interface EmailCardConfig {
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  badgeLabel: string;
  eyebrow: string;
  title: string;
  recipientName?: string;
  intro: string;
  rows: DetailRow[];
  note?: string;
  signOff?: string;
  footer: string;
}

@Injectable({
  providedIn: 'root',
})
export class TicketEmailService {
  constructor(
    private emailService: EmailService,
    private userService: UserService,
  ) {}

  sendUserCredentialsEmail(user: any) {
    if (!user?.email) return;

    const payload = {
      to: user.email,
      subject: 'Your Account Credentials',
      body: this.renderCard(
        {
          accentColor: '#014421',
          badgeBg: '#ecfdf5',
          badgeText: '#014421',
          badgeBorder: '#a7f3d0',
          badgeLabel: 'New Account',
          eyebrow: 'Account Setup',
          title: 'Login Credentials',
          recipientName: user.name || 'User',
          intro:
            'Your account has been created. Use the credentials below to access the Wi-Fi service.',
          rows: [
            {
              label: 'Username',
              value: user.username || 'N/A',
              highlight: true,
              monospace: true,
            },
            {
              label: 'Password',
              value: user.password || 'N/A',
              highlight: true,
              monospace: true,
            },
          ],
          note: 'Keep these credentials secure and change your password if prompted.',
          signOff: 'IT Support Team',
          footer: 'Automated notification • IT Support',
        },
        false,
      ),
    };

    this.emailService.sendEmail(payload).subscribe();
  }

  sendTicketNotification(form: any): Observable<any> {
    const ticketNo = form.ticketNumber || 'N/A';
    const name = form.fullName || 'Customer';
    const priority = form.PriorityLevel || 'N/A';
    const topic = form.HelpTopic || 'N/A';
    const details = form.details || 'N/A';

    return this.userService.getAgents().pipe(
      switchMap((agents: string[]) => {
        const payload = {
          to: form.email,
          subject: `Ticket Confirmation – #${ticketNo}`,
          body: this.renderCard(
            {
              accentColor: '#014421',
              badgeBg: '#ecfdf5',
              badgeText: '#014421',
              badgeBorder: '#a7f3d0',
              badgeLabel: 'Received',
              eyebrow: 'Support Confirmation',
              title: `Ticket #${ticketNo}`,
              recipientName: name,
              intro:
                'We have received your support request. Our IT team will review it and follow up as soon as possible.',
              rows: [
                {
                  label: 'Ticket Number',
                  value: `#${ticketNo}`,
                  highlight: true,
                  monospace: true,
                },
                { label: 'Priority', value: priority },
                { label: 'Help Topic', value: topic },
              ],
              note: 'Save your ticket number for reference and follow-ups.',
              signOff: 'IT Support Team',
              footer: 'Automated confirmation • Customer Copy',
            },
            false,
          ),
          agents,
          agentSubject: `New Ticket – #${ticketNo}`,
          agentBody: this.renderCard(
            {
              accentColor: '#ef4444',
              badgeBg: '#450a0a',
              badgeText: '#f87171',
              badgeBorder: '#7f1d1d',
              badgeLabel: priority,
              eyebrow: 'Internal Helpdesk Alert',
              title: `Ticket #${ticketNo}`,
              intro:
                'A new support ticket has been submitted and needs review and assignment.',
              rows: [
                {
                  label: 'Ticket',
                  value: `#${ticketNo}`,
                  highlight: true,
                  monospace: true,
                },
                { label: 'Requestor', value: name },
                { label: 'Email', value: form.email || 'N/A' },
                { label: 'Priority', value: priority, highlight: true },
                { label: 'Help Topic', value: topic },
                { label: 'Details', value: details },
              ],
              note: 'Log in to the Helpdesk System to review and assign this ticket.',
              footer: 'Internal Helpdesk Notification • IT Department',
            },
            true,
          ),
        };

        return this.emailService.sendEmail(payload);
      }),
    );
  }

  private renderRows(rows: DetailRow[], isDark: boolean): string {
    const labelColor = isDark ? '#94a3b8' : '#64748b';
    const valueColor = isDark ? '#f1f5f9' : '#0f172a';
    const borderColor = isDark ? '#334155' : '#e2e8f0';

    return rows
      .map((row, idx) => {
        const isLast = idx === rows.length - 1;
        const borderStyle = isLast
          ? ''
          : `border-bottom: 1px solid ${borderColor};`;
        const valStyle = row.highlight
          ? `color: ${isDark ? '#fbbf24' : '#0f172a'}; font-weight: 700;`
          : `color: ${valueColor}; font-weight: 500;`;
        const fontStyle = row.monospace
          ? `font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;`
          : '';
        const valueClass = isLast ? 'detail-value-last' : 'detail-value';

        return `
          <tr>
            <td class="detail-label" style="padding: 11px 14px; font-size: 13px; color: ${labelColor}; ${borderStyle} width: 130px; vertical-align: top;">
              ${this.escapeHtml(row.label)}
            </td>
            <td class="${valueClass}" style="padding: 11px 14px; font-size: 13px; ${valStyle} ${fontStyle} ${borderStyle} word-break: break-word;">
              ${this.escapeHtml(row.value)}
            </td>
          </tr>`;
      })
      .join('');
  }

  private renderCard(cfg: EmailCardConfig, isDark: boolean): string {
    const pageBg = isDark ? '#0f172a' : '#f8fafc';
    const cardBg = isDark ? '#1e293b' : '#ffffff';
    const cardBorder = isDark ? '#334155' : '#e2e8f0';
    const innerBoxBg = isDark ? '#0f172a' : '#f8fafc';
    const eyebrowColor = isDark ? '#94a3b8' : '#64748b';
    const titleColor = isDark ? '#f8fafc' : '#0f172a';
    const greetingColor = isDark ? '#f1f5f9' : '#0f172a';
    const bodyTextColor = isDark ? '#cbd5e1' : '#475569';
    const signOffColor = isDark ? '#cbd5e1' : '#334155';
    const footerColor = isDark ? '#64748b' : '#94a3b8';
    const maxWidth = isDark ? 580 : 560;

    return `
<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>${this.escapeHtml(cfg.title)}</title>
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
      .email-wrapper {
        padding: 16px 10px !important;
      }
      .email-card {
        width: 100% !important;
        border-radius: 10px !important;
      }
      .card-padding {
        padding: 20px 18px !important;
      }
      .header-stack {
        display: block !important;
        width: 100% !important;
        text-align: left !important;
      }
      .badge-cell {
        padding-top: 10px !important;
      }
      .detail-label {
        display: block !important;
        width: 100% !important;
        padding: 10px 14px 2px 14px !important;
        border-bottom: none !important;
        font-size: 11px !important;
        text-transform: uppercase !important;
        letter-spacing: 0.04em !important;
      }
      .detail-value {
        display: block !important;
        width: 100% !important;
        padding: 0 14px 10px 14px !important;
        font-size: 14px !important;
      }
      .detail-value-last {
        display: block !important;
        width: 100% !important;
        padding: 0 14px 12px 14px !important;
        font-size: 14px !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: ${pageBg}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${bodyTextColor};">
  <!-- Preheader Preview Text -->
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all;">
    ${this.escapeHtml(cfg.badgeLabel)}: ${this.escapeHtml(cfg.intro)}
  </div>

  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" class="email-wrapper" style="background-color: ${pageBg}; padding: 32px 16px;">
    <tr>
      <td align="center" valign="top">
        <!--[if mso]>
        <table role="presentation" align="center" border="0" cellspacing="0" cellpadding="0" width="${maxWidth}">
        <tr>
        <td>
        <![endif]-->
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" class="email-card" style="max-width: ${maxWidth}px; width: 100%; background-color: ${cardBg}; border: 1px solid ${cardBorder}; border-radius: 12px; overflow: hidden;">
          <!-- Top Accent Bar -->
          <tr>
            <td style="height: 4px; background-color: ${cfg.accentColor}; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td class="card-padding" style="padding: 28px 28px 24px 28px;">
              <!-- Responsive Header Row -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
                <tr>
                  <td valign="top" class="header-stack" style="padding-right: 12px;">
                    <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: ${eyebrowColor};">
                      ${this.escapeHtml(cfg.eyebrow)}
                    </div>
                    <h1 style="margin: 4px 0 0 0; font-size: 20px; line-height: 26px; font-weight: 700; color: ${titleColor}; word-break: break-word;">
                      ${this.escapeHtml(cfg.title)}
                    </h1>
                  </td>
                  <td valign="top" align="right" class="header-stack badge-cell" style="white-space: nowrap;">
                    <span style="display: inline-block; padding: 5px 12px; border-radius: 9999px; background-color: ${cfg.badgeBg}; color: ${cfg.badgeText}; border: 1px solid ${cfg.badgeBorder}; font-size: 12px; font-weight: 700; line-height: 16px;">
                      ${this.escapeHtml(cfg.badgeLabel)}
                    </span>
                  </td>
                </tr>
              </table>

              ${
                cfg.recipientName
                  ? `<p style="margin: 0 0 10px 0; font-size: 15px; line-height: 22px; color: ${greetingColor}; font-weight: 500;">Hi ${this.escapeHtml(cfg.recipientName)},</p>`
                  : ''
              }

              <p style="margin: 0 0 22px 0; font-size: 14px; line-height: 22px; color: ${bodyTextColor};">
                ${this.escapeHtml(cfg.intro)}
              </p>

              <!-- Details Table -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid ${cardBorder}; border-radius: 10px; background-color: ${innerBoxBg}; margin-bottom: 20px; border-collapse: separate; border-spacing: 0;">
                ${this.renderRows(cfg.rows, isDark)}
              </table>

              ${
                cfg.note
                  ? `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: ${cfg.signOff ? '22px' : '0'};">
                      <tr>
                        <td style="padding: 12px 14px; background-color: ${innerBoxBg}; border-left: 3px solid ${cfg.accentColor}; border-radius: 6px; font-size: 13px; line-height: 20px; color: ${bodyTextColor};">
                          ${this.escapeHtml(cfg.note)}
                        </td>
                      </tr>
                    </table>`
                  : ''
              }

              ${
                cfg.signOff
                  ? `<p style="margin: 0; font-size: 14px; line-height: 21px; color: ${signOffColor};">
                      Best regards,<br>
                      <strong style="color: ${titleColor};">${this.escapeHtml(cfg.signOff)}</strong>
                    </p>`
                  : ''
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="card-padding" style="padding: 14px 28px; background-color: ${innerBoxBg}; border-top: 1px solid ${cardBorder}; font-size: 12px; line-height: 18px; color: ${footerColor}; text-align: center;">
              ${this.escapeHtml(cfg.footer)}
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