

// import { Injectable } from '@angular/core';
// import { Observable, of } from 'rxjs';
// import { EmailService } from './email.service';

// interface StatusTheme {
//   accentColor: string;
//   pillBg: string;
//   pillText: string;
//   label: string;
//   message: string;
//   notice: string;
// }

// @Injectable({
//   providedIn: 'root',
// })
// export class ApproveZoomEmailService {
//   constructor(private emailService: EmailService) {}

//   sendStatusEmail(schedule: any, newStatus: string): Observable<any> {
//     if (!schedule?.RequesterEmail) {
//       console.error('Cannot send status email: RequesterEmail is missing.');
//       return of(null);
//     }

//     const normalizedStatus = (newStatus || 'Update').trim();
//     const activityName = schedule.ActivityName || 'Meeting';
//     const subject = `Zoom Request ${normalizedStatus} – ${activityName}`;

//     const themes: Record<string, StatusTheme> = {
//       Approved: {
//         accentColor: '#16a34a',
//         pillBg: '#dcfce7',
//         pillText: '#15803d',
//         label: 'Approved',
//         message: 'Your Zoom meeting request has been approved.',
//         notice: 'Your request is confirmed and ready for scheduling.',
//       },
//       Rejected: {
//         accentColor: '#dc2626',
//         pillBg: '#fee2e2',
//         pillText: '#b91c1c',
//         label: 'Rejected',
//         message: 'Your Zoom meeting request could not be approved.',
//         notice: 'Please reach out to the IT team if you need more details or want to reschedule.',
//       },
//       Pending: {
//         accentColor: '#d97706',
//         pillBg: '#fef3c7',
//         pillText: '#b45309',
//         label: 'Pending Review',
//         message: 'Your Zoom meeting request is currently under review.',
//         notice: 'The IT team is reviewing your request and will notify you once a decision is made.',
//       },
//     };

//     const theme: StatusTheme = themes[normalizedStatus] || {
//       accentColor: '#4f46e5',
//       pillBg: '#e0e7ff',
//       pillText: '#4338ca',
//       label: normalizedStatus,
//       message: `Your Zoom meeting request status is now ${normalizedStatus}.`,
//       notice: 'Contact the IT team if you have any questions about this update.',
//     };

//     const dateRange = schedule.EndDate
//       ? `${schedule.StartDate || ''} – ${schedule.EndDate}`
//       : schedule.StartDate || 'N/A';

//     const timeRange =
//       schedule.TimeStart || schedule.TimeEnd
//         ? `${schedule.TimeStart || ''} – ${schedule.TimeEnd || ''}`.replace(/^ – | – $/g, '')
//         : 'N/A';

//     const body = `
// <!DOCTYPE html>
// <html lang="en">
// <head>
//   <meta charset="UTF-8">
//   <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   <title>${subject}</title>
// </head>
// <body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
//   <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 32px 16px;">
//     <tr>
//       <td align="center">
//         <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
//           <!-- Top Accent Bar -->
//           <tr>
//             <td style="height: 4px; background-color: ${theme.accentColor}; font-size: 0; line-height: 0;">&nbsp;</td>
//           </tr>

//           <!-- Main Content -->
//           <tr>
//             <td style="padding: 28px;">
//               <!-- Header Row -->
//               <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
//                 <tr>
//                   <td valign="middle">
//                     <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b;">
//                       Zoom Schedule Update
//                     </div>
//                     <h1 style="margin: 4px 0 0 0; font-size: 20px; line-height: 28px; font-weight: 700; color: #0f172a;">
//                       ${activityName}
//                     </h1>
//                   </td>
//                   <td valign="middle" align="right">
//                     <span style="display: inline-block; padding: 6px 12px; border-radius: 9999px; background-color: ${theme.pillBg}; color: ${theme.pillText}; font-size: 12px; font-weight: 700;">
//                       ${theme.label}
//                     </span>
//                   </td>
//                 </tr>
//               </table>

//               <p style="margin: 0 0 12px 0; font-size: 15px; line-height: 22px; color: #1e293b;">
//                 Hi ${schedule.RequesterName || 'there'},
//               </p>

//               <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 22px; color: #475569;">
//                 ${theme.message}
//               </p>

//               <!-- Details Table -->
//               <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid #e2e8f0; border-radius: 8px; background-color: #f8fafc; margin-bottom: 20px;">
//                 <tr>
//                   <td style="padding: 10px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0; width: 110px;">
//                     Topic
//                   </td>
//                   <td style="padding: 10px 14px; font-size: 13px; font-weight: 600; color: #0f172a; border-bottom: 1px solid #e2e8f0;">
//                     ${activityName}
//                   </td>
//                 </tr>
//                 <tr>
//                   <td style="padding: 10px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0;">
//                     Setup Type
//                   </td>
//                   <td style="padding: 10px 14px; font-size: 13px; color: #1e293b; border-bottom: 1px solid #e2e8f0;">
//                     ${schedule.SetupType || 'N/A'}
//                   </td>
//                 </tr>
//                 <tr>
//                   <td style="padding: 10px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0;">
//                     Date
//                   </td>
//                   <td style="padding: 10px 14px; font-size: 13px; color: #1e293b; border-bottom: 1px solid #e2e8f0;">
//                     ${dateRange}
//                   </td>
//                 </tr>
//                 <tr>
//                   <td style="padding: 10px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0;">
//                     Time
//                   </td>
//                   <td style="padding: 10px 14px; font-size: 13px; color: #1e293b; border-bottom: 1px solid #e2e8f0;">
//                     ${timeRange}
//                   </td>
//                 </tr>
//                 <tr>
//                   <td style="padding: 10px 14px; font-size: 13px; color: #64748b;">
//                     Requester
//                   </td>
//                   <td style="padding: 10px 14px; font-size: 13px; color: #1e293b;">
//                     ${schedule.RequesterName || 'N/A'}
//                   </td>
//                 </tr>
//               </table>

//               <!-- Subtle Note -->
//               <p style="margin: 0 0 24px 0; padding: 12px 14px; background-color: #f8fafc; border-left: 3px solid ${theme.accentColor}; border-radius: 4px; font-size: 13px; line-height: 20px; color: #475569;">
//                 ${theme.notice}
//               </p>

//               <p style="margin: 0; font-size: 14px; line-height: 21px; color: #334155;">
//                 Best regards,<br>
//                 <strong style="color: #0f172a;">IT Operations Team</strong>
//               </p>
//             </td>
//           </tr>

//           <!-- Footer -->
//           <tr>
//             <td style="padding: 14px 28px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
//               Automated notification from Zoom Schedule Management
//             </td>
//           </tr>
//         </table>
//       </td>
//     </tr>
//   </table>
// </body>
// </html>
// `;

//     return this.emailService.sendEmail({
//       to: schedule.RequesterEmail,
//       subject,
//       body,
//     });
//   }
// }

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { EmailService } from './email.service';

interface StatusTheme {
  accentColor: string;
  pillBg: string;
  pillText: string;
  pillBorder: string;
  label: string;
  message: string;
  notice: string;
}

@Injectable({
  providedIn: 'root',
})
export class ApproveZoomEmailService {
  constructor(private emailService: EmailService) {}

  sendStatusEmail(schedule: any, newStatus: string): Observable<any> {
    if (!schedule?.RequesterEmail) {
      console.error('Cannot send status email: RequesterEmail is missing.');
      return of(null);
    }

    const normalizedStatus = (newStatus || 'Update').trim();
    const rawActivityName = schedule.ActivityName || 'Meeting';
    const activityName = this.escapeHtml(rawActivityName);
    const requesterName = this.escapeHtml(schedule.RequesterName || 'there');
    const setupType = this.escapeHtml(schedule.SetupType || 'N/A');

    const subject = `Zoom Request ${normalizedStatus} – ${rawActivityName}`;

    const themes: Record<string, StatusTheme> = {
      Approved: {
        accentColor: '#014421',
        pillBg: '#ecfdf5',
        pillText: '#014421',
        pillBorder: '#a7f3d0',
        label: 'Approved',
        message: 'Your Zoom meeting request has been approved.',
        notice: 'Your request is confirmed and ready for scheduling.',
      },
      Rejected: {
        accentColor: '#7B1113',
        pillBg: '#fef2f2',
        pillText: '#7B1113',
        pillBorder: '#fecaca',
        label: 'Rejected',
        message: 'Your Zoom meeting request could not be approved.',
        notice: 'Please reach out to the IT team if you need more details or want to reschedule.',
      },
      Pending: {
        accentColor: '#d97706',
        pillBg: '#fffbeb',
        pillText: '#b45309',
        pillBorder: '#fde68a',
        label: 'Pending Review',
        message: 'Your Zoom meeting request is currently under review.',
        notice: 'The IT team is reviewing your request and will notify you once a decision is made.',
      },
    };

    const theme: StatusTheme = themes[normalizedStatus] || {
      accentColor: '#4f46e5',
      pillBg: '#eef2ff',
      pillText: '#4338ca',
      pillBorder: '#c7d2fe',
      label: this.escapeHtml(normalizedStatus),
      message: `Your Zoom meeting request status is now ${this.escapeHtml(normalizedStatus)}.`,
      notice: 'Contact the IT team if you have any questions about this update.',
    };

    const startDate = schedule.StartDate || '';
    const endDate = schedule.EndDate || '';
    const dateRange =
      startDate && endDate && startDate !== endDate
        ? `${this.escapeHtml(startDate)} – ${this.escapeHtml(endDate)}`
        : this.escapeHtml(startDate || endDate || 'N/A');

    const rawTimeRange =
      schedule.TimeStart || schedule.TimeEnd
        ? `${schedule.TimeStart || ''} – ${schedule.TimeEnd || ''}`.replace(/^ – | – $/g, '')
        : 'N/A';
    const timeRange = this.escapeHtml(rawTimeRange);

    const body = `
<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>${this.escapeHtml(subject)}</title>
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
      background-color: #f8fafc;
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
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <!-- Preheader Preview Text (hidden in body, shown in inbox snippet) -->
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all;">
    ${theme.label}: ${theme.message} (${activityName} – ${dateRange})
  </div>

  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" class="email-wrapper" style="background-color: #f8fafc; padding: 32px 16px;">
    <tr>
      <td align="center" valign="top">
        <!--[if mso]>
        <table role="presentation" align="center" border="0" cellspacing="0" cellpadding="0" width="560">
        <tr>
        <td>
        <![endif]-->
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" class="email-card" style="max-width: 560px; width: 100%; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
          <!-- Top Accent Bar -->
          <tr>
            <td style="height: 4px; background-color: ${theme.accentColor}; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td class="card-padding" style="padding: 28px 28px 24px 28px;">
              <!-- Responsive Header Row -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
                <tr>
                  <td valign="top" class="header-stack" style="padding-right: 12px;">
                    <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b;">
                      Zoom Schedule Update
                    </div>
                    <h1 style="margin: 4px 0 0 0; font-size: 20px; line-height: 26px; font-weight: 700; color: #0f172a; word-break: break-word;">
                      ${activityName}
                    </h1>
                  </td>
                  <td valign="top" align="right" class="header-stack badge-cell" style="white-space: nowrap;">
                    <span style="display: inline-block; padding: 5px 12px; border-radius: 9999px; background-color: ${theme.pillBg}; color: ${theme.pillText}; border: 1px solid ${theme.pillBorder}; font-size: 12px; font-weight: 700; line-height: 16px;">
                      ${theme.label}
                    </span>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 10px 0; font-size: 15px; line-height: 22px; color: #0f172a; font-weight: 500;">
                Hi ${requesterName},
              </p>

              <p style="margin: 0 0 22px 0; font-size: 14px; line-height: 22px; color: #475569;">
                ${theme.message}
              </p>

              <!-- Details Table (Stacks cleanly on mobile < 600px) -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid #e2e8f0; border-radius: 10px; background-color: #f8fafc; margin-bottom: 20px; border-collapse: separate; border-spacing: 0;">
                <tr>
                  <td class="detail-label" style="padding: 11px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0; width: 120px; vertical-align: top;">
                    Topic
                  </td>
                  <td class="detail-value" style="padding: 11px 14px; font-size: 13px; font-weight: 600; color: #0f172a; border-bottom: 1px solid #e2e8f0; word-break: break-word;">
                    ${activityName}
                  </td>
                </tr>
                <tr>
                  <td class="detail-label" style="padding: 11px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0; vertical-align: top;">
                    Setup Type
                  </td>
                  <td class="detail-value" style="padding: 11px 14px; font-size: 13px; color: #1e293b; border-bottom: 1px solid #e2e8f0;">
                    ${setupType}
                  </td>
                </tr>
                <tr>
                  <td class="detail-label" style="padding: 11px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0; vertical-align: top;">
                    Date
                  </td>
                  <td class="detail-value" style="padding: 11px 14px; font-size: 13px; color: #1e293b; border-bottom: 1px solid #e2e8f0;">
                    ${dateRange}
                  </td>
                </tr>
                <tr>
                  <td class="detail-label" style="padding: 11px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0; vertical-align: top;">
                    Time
                  </td>
                  <td class="detail-value" style="padding: 11px 14px; font-size: 13px; color: #1e293b; border-bottom: 1px solid #e2e8f0;">
                    ${timeRange}
                  </td>
                </tr>
                <tr>
                  <td class="detail-label" style="padding: 11px 14px; font-size: 13px; color: #64748b; vertical-align: top;">
                    Requester
                  </td>
                  <td class="detail-value-last" style="padding: 11px 14px; font-size: 13px; color: #1e293b;">
                    ${this.escapeHtml(schedule.RequesterName || 'N/A')}
                  </td>
                </tr>
              </table>

              <!-- Notice Callout -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 22px;">
                <tr>
                  <td style="padding: 12px 14px; background-color: #f8fafc; border-left: 3px solid ${theme.accentColor}; border-radius: 6px; font-size: 13px; line-height: 20px; color: #475569;">
                    ${theme.notice}
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 14px; line-height: 21px; color: #334155;">
                Best regards,<br>
                <strong style="color: #0f172a;">IT Operations Team</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="card-padding" style="padding: 14px 28px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; line-height: 18px; color: #94a3b8; text-align: center;">
              Automated notification from Zoom Schedule Management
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
</html>
`;

    return this.emailService.sendEmail({
      to: schedule.RequesterEmail,
      subject,
      body,
    });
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