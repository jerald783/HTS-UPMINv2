// import { Injectable } from '@angular/core';
// import { EmailService } from '../notification-services/email.service';
// import { UserService } from '../UserServices/user.service';

// interface DetailRow {
//   label: string;
//   value: string;
//   highlight?: boolean;
// }

// interface TemplateConfig {
//   accentColor: string;
//   badgeBg: string;
//   badgeText: string;
//   badgeLabel: string;
//   eyebrow: string;
//   title: string;
//   recipientName: string;
//   intro: string;
//   rows: DetailRow[];
//   note?: string;
//   signOff?: string;
//   footer: string;
// }

// @Injectable({
//   providedIn: 'root',
// })
// export class SlaService {
//   private agentsCache: string[] = [];

//   constructor(
//     private mailService: EmailService,
//     private userService: UserService,
//   ) {
//     this.userService.getAgents().subscribe((agents: string[]) => {
//       this.agentsCache = agents;
//     });
//   }

//   checkSlaNotifications(tickets: any[], getRemainingTime: (t: any) => string) {
//     const now = Date.now();

//     tickets.forEach((ticket) => {
//       if (!ticket.DueDate || ticket.CurrentStatus === 'Resolved') return;

//       const due = new Date(ticket.DueDate).getTime();
//       const remaining = due - now;

//       if (remaining <= 0 && !ticket.overdueNotified) {
//         ticket.overdueNotified = true;
//         ticket.slaNotified = true;
//         this.sendOverdueEmail(ticket);
//         return;
//       }

//       let threshold = 0;
//       switch (ticket.PriorityLevel) {
//         case 'High':
//           threshold = 1 * 60 * 60 * 1000;
//           break;
//         case 'Medium':
//           threshold = 5 * 60 * 60 * 1000;
//           break;
//         case 'Low':
//           threshold = 10 * 60 * 60 * 1000;
//           break;
//       }

//       if (remaining <= threshold && !ticket.slaNotified) {
//         ticket.slaNotified = true;
//         this.sendSlaEmail(ticket, getRemainingTime(ticket));
//       }
//     });
//   }

//   private sendSlaEmail(ticket: any, remainingTime: string) {
//     const ticketNum = ticket.TicketNumber || 'N/A';
//     const priority = ticket.PriorityLevel || 'N/A';
//     const topic = ticket.HelpTopic || 'N/A';
//     const clientName = ticket.FullName || 'Customer';

//     const payload = {
//       to: ticket.Email,
//       subject: `SLA Warning – Ticket ${ticketNum}`,
//       body: this.renderCustomerEmail({
//         accentColor: '#d97706',
//         badgeBg: '#fef3c7',
//         badgeText: '#b45309',
//         badgeLabel: 'SLA Warning',
//         eyebrow: 'Support SLA Notice',
//         title: `Ticket ${ticketNum}`,
//         recipientName: clientName,
//         intro: 'Your support ticket is approaching its SLA deadline. Please monitor updates regarding this request.',
//         rows: [
//           { label: 'Ticket Number', value: ticketNum },
//           { label: 'Priority', value: priority },
//           { label: 'Remaining Time', value: remainingTime, highlight: true },
//           { label: 'Help Topic', value: topic },
//         ],
//         note: 'Please coordinate with the assigned support team before the SLA deadline passes.',
//         signOff: 'IT Support Team',
//         footer: 'Automated SLA notification • IT Support',
//       }),
//       agents: this.agentsCache,
//       agentSubject: `SLA Warning – ${ticketNum}`,
//       agentBody: this.renderAgentEmail({
//         accentColor: '#d97706',
//         badgeBg: '#451a03',
//         badgeText: '#fbbf24',
//         badgeLabel: 'SLA Warning',
//         eyebrow: 'Internal SLA Alert',
//         title: `Ticket ${ticketNum}`,
//         recipientName: 'Support Team',
//         intro: 'A ticket is nearing its SLA deadline and requires attention.',
//         rows: [
//           { label: 'Ticket', value: ticketNum },
//           { label: 'Client', value: clientName },
//           { label: 'Priority', value: priority },
//           { label: 'Remaining Time', value: remainingTime, highlight: true },
//           { label: 'Help Topic', value: topic },
//         ],
//         note: 'Review and update this ticket before the SLA expires.',
//         footer: 'Internal SLA Monitoring • IT Department',
//       }),
//     };

//     this.mailService.sendEmail(payload).subscribe();
//   }

//   private sendOverdueEmail(ticket: any) {
//     const ticketNum = ticket.TicketNumber || 'N/A';
//     const priority = ticket.PriorityLevel || 'N/A';
//     const topic = ticket.HelpTopic || 'N/A';
//     const clientName = ticket.FullName || 'Customer';
//     const dueFormatted = new Date(ticket.DueDate).toLocaleString();

//     const payload = {
//       to: ticket.Email,
//       subject: `Ticket Overdue – ${ticketNum}`,
//       body: this.renderCustomerEmail({
//         accentColor: '#dc2626',
//         badgeBg: '#fee2e2',
//         badgeText: '#b91c1c',
//         badgeLabel: 'Overdue',
//         eyebrow: 'Support SLA Notice',
//         title: `Ticket ${ticketNum}`,
//         recipientName: clientName,
//         intro: 'Your support ticket has passed its SLA deadline and is currently marked as overdue.',
//         rows: [
//           { label: 'Ticket Number', value: ticketNum },
//           { label: 'Priority', value: priority, highlight: true },
//           { label: 'Help Topic', value: topic },
//           { label: 'Due Date', value: dueFormatted },
//         ],
//         note: 'Please coordinate with the assigned support team so we can resolve this promptly.',
//         signOff: 'IT Support Team',
//         footer: 'Automated overdue notification • IT Support',
//       }),
//       agents: this.agentsCache,
//       agentSubject: `Overdue – ${ticketNum}`,
//       agentBody: this.renderAgentEmail({
//         accentColor: '#dc2626',
//         badgeBg: '#450a0a',
//         badgeText: '#f87171',
//         badgeLabel: 'Overdue',
//         eyebrow: 'Internal Escalation',
//         title: `Ticket ${ticketNum}`,
//         recipientName: 'Support Team',
//         intro: 'This ticket has exceeded its SLA deadline.',
//         rows: [
//           { label: 'Ticket', value: ticketNum },
//           { label: 'Client', value: clientName },
//           { label: 'Priority', value: priority, highlight: true },
//           { label: 'Help Topic', value: topic },
//           { label: 'Due Date', value: dueFormatted },
//         ],
//         note: 'Immediate escalation and follow-up are required.',
//         footer: 'Internal Escalation Notice • IT Department',
//       }),
//     };

//     this.mailService.sendEmail(payload).subscribe();
//   }

//   sendStatusEmail(ticket: any, status: string) {
//     if (!ticket.Email) return;

//     const isResolved = status === 'Resolved';
//     const accentColor = isResolved ? '#16a34a' : '#2563eb';
//     const badgeBg = isResolved ? '#dcfce7' : '#dbeafe';
//     const badgeText = isResolved ? '#15803d' : '#1d4ed8';
//     const darkBadgeBg = isResolved ? '#052e16' : '#172554';
//     const darkBadgeText = isResolved ? '#4ade80' : '#60a5fa';

//     const ticketNum = ticket.TicketNumber || 'N/A';
//     const priority = ticket.PriorityLevel || 'N/A';
//     const topic = ticket.HelpTopic || 'N/A';
//     const clientName = ticket.FullName || 'Customer';

//     const payload = {
//       to: ticket.Email,
//       subject: `Ticket ${status} – ${ticketNum}`,
//       body: this.renderCustomerEmail({
//         accentColor,
//         badgeBg,
//         badgeText,
//         badgeLabel: status,
//         eyebrow: 'Ticket Status Update',
//         title: `Ticket ${ticketNum}`,
//         recipientName: clientName,
//         intro: isResolved
//           ? 'Your support ticket has been marked as resolved.'
//           : 'Your support ticket has been reopened for further work.',
//         rows: [
//           { label: 'Ticket Number', value: ticketNum },
//           { label: 'Status', value: status, highlight: true },
//           { label: 'Priority', value: priority },
//           { label: 'Help Topic', value: topic },
//         ],
//         signOff: 'IT Support Team',
//         footer: 'Automated status notification • IT Support',
//       }),
//       agents: ticket.AgentAssigned ? [ticket.AgentAssigned] : this.agentsCache,
//       agentSubject: `${ticketNum} – ${status}`,
//       agentBody: this.renderAgentEmail({
//         accentColor,
//         badgeBg: darkBadgeBg,
//         badgeText: darkBadgeText,
//         badgeLabel: status,
//         eyebrow: 'Internal Status Update',
//         title: `Ticket ${ticketNum}`,
//         recipientName: 'Support Team',
//         intro: `Ticket status changed to ${status}.`,
//         rows: [
//           { label: 'Ticket', value: ticketNum },
//           { label: 'Client', value: clientName },
//           { label: 'Status', value: status, highlight: true },
//           { label: 'Priority', value: priority },
//           { label: 'Help Topic', value: topic },
//         ],
//         footer: 'Internal Status Notification • IT Department',
//       }),
//     };

//     this.mailService.sendEmail(payload).subscribe();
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
//             <td style="padding: 10px 14px; font-size: 13px; color: ${labelColor}; ${borderStyle} width: 130px;">
//               ${row.label}
//             </td>
//             <td style="padding: 10px 14px; font-size: 13px; ${valStyle} ${borderStyle}">
//               ${row.value}
//             </td>
//           </tr>`;
//       })
//       .join('');
//   }

//   private renderCustomerEmail(cfg: TemplateConfig): string {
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

//               <p style="margin: 0 0 10px 0; font-size: 15px; line-height: 22px; color: #1e293b;">
//                 Hi ${cfg.recipientName},
//               </p>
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

//   private renderAgentEmail(cfg: TemplateConfig): string {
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
import { EmailService } from '../notification-services/email.service';
import { UserService } from '../UserServices/user.service';

interface DetailRow {
  label: string;
  value: string;
  highlight?: boolean;
}

interface TemplateConfig {
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  badgeLabel: string;
  eyebrow: string;
  title: string;
  recipientName: string;
  intro: string;
  rows: DetailRow[];
  note?: string;
  signOff?: string;
  footer: string;
}

@Injectable({
  providedIn: 'root',
})
export class SlaService {
  private agentsCache: string[] = [];

  constructor(
    private mailService: EmailService,
    private userService: UserService,
  ) {
    this.userService.getAgents().subscribe((agents: string[]) => {
      this.agentsCache = agents;
    });
  }

  checkSlaNotifications(tickets: any[], getRemainingTime: (t: any) => string) {
    const now = Date.now();

    tickets.forEach((ticket) => {
      if (!ticket.DueDate || ticket.CurrentStatus === 'Resolved') return;

      const due = new Date(ticket.DueDate).getTime();
      const remaining = due - now;

      if (remaining <= 0 && !ticket.overdueNotified) {
        ticket.overdueNotified = true;
        ticket.slaNotified = true;
        this.sendOverdueEmail(ticket);
        return;
      }

      let threshold = 0;
      switch (ticket.PriorityLevel) {
        case 'High':
          threshold = 1 * 60 * 60 * 1000;
          break;
        case 'Medium':
          threshold = 5 * 60 * 60 * 1000;
          break;
        case 'Low':
          threshold = 10 * 60 * 60 * 1000;
          break;
      }

      if (remaining <= threshold && !ticket.slaNotified) {
        ticket.slaNotified = true;
        this.sendSlaEmail(ticket, getRemainingTime(ticket));
      }
    });
  }

  private sendSlaEmail(ticket: any, remainingTime: string) {
    const ticketNum = ticket.TicketNumber || 'N/A';
    const priority = ticket.PriorityLevel || 'N/A';
    const topic = ticket.HelpTopic || 'N/A';
    const clientName = ticket.FullName || 'Customer';

    const payload = {
      to: ticket.Email,
      subject: `SLA Warning – Ticket ${ticketNum}`,
      body: this.renderEmail(
        {
          accentColor: '#d97706',
          badgeBg: '#fffbeb',
          badgeText: '#b45309',
          badgeBorder: '#fde68a',
          badgeLabel: 'SLA Warning',
          eyebrow: 'Support SLA Notice',
          title: `Ticket ${ticketNum}`,
          recipientName: clientName,
          intro:
            'Your support ticket is approaching its SLA deadline. Please monitor updates regarding this request.',
          rows: [
            { label: 'Ticket Number', value: ticketNum },
            { label: 'Priority', value: priority },
            { label: 'Remaining Time', value: remainingTime, highlight: true },
            { label: 'Help Topic', value: topic },
          ],
          note: 'Please coordinate with the assigned support team before the SLA deadline passes.',
          signOff: 'IT Support Team',
          footer: 'Automated SLA notification • IT Support',
        },
        false,
      ),
      agents: this.agentsCache,
      agentSubject: `SLA Warning – ${ticketNum}`,
      agentBody: this.renderEmail(
        {
          accentColor: '#f59e0b',
          badgeBg: '#451a03',
          badgeText: '#fbbf24',
          badgeBorder: '#78350f',
          badgeLabel: 'SLA Warning',
          eyebrow: 'Internal SLA Alert',
          title: `Ticket ${ticketNum}`,
          recipientName: 'Support Team',
          intro: 'A ticket is nearing its SLA deadline and requires attention.',
          rows: [
            { label: 'Ticket', value: ticketNum },
            { label: 'Client', value: clientName },
            { label: 'Priority', value: priority },
            { label: 'Remaining Time', value: remainingTime, highlight: true },
            { label: 'Help Topic', value: topic },
          ],
          note: 'Review and update this ticket before the SLA expires.',
          footer: 'Internal SLA Monitoring • IT Department',
        },
        true,
      ),
    };

    this.mailService.sendEmail(payload).subscribe();
  }

  private sendOverdueEmail(ticket: any) {
    const ticketNum = ticket.TicketNumber || 'N/A';
    const priority = ticket.PriorityLevel || 'N/A';
    const topic = ticket.HelpTopic || 'N/A';
    const clientName = ticket.FullName || 'Customer';
    const dueFormatted = new Date(ticket.DueDate).toLocaleString();

    const payload = {
      to: ticket.Email,
      subject: `Ticket Overdue – ${ticketNum}`,
      body: this.renderEmail(
        {
          accentColor: '#7B1113',
          badgeBg: '#fef2f2',
          badgeText: '#7B1113',
          badgeBorder: '#fecaca',
          badgeLabel: 'Overdue',
          eyebrow: 'Support SLA Notice',
          title: `Ticket ${ticketNum}`,
          recipientName: clientName,
          intro:
            'Your support ticket has passed its SLA deadline and is currently marked as overdue.',
          rows: [
            { label: 'Ticket Number', value: ticketNum },
            { label: 'Priority', value: priority, highlight: true },
            { label: 'Help Topic', value: topic },
            { label: 'Due Date', value: dueFormatted },
          ],
          note: 'Please coordinate with the assigned support team so we can resolve this promptly.',
          signOff: 'IT Support Team',
          footer: 'Automated overdue notification • IT Support',
        },
        false,
      ),
      agents: this.agentsCache,
      agentSubject: `Overdue – ${ticketNum}`,
      agentBody: this.renderEmail(
        {
          accentColor: '#ef4444',
          badgeBg: '#450a0a',
          badgeText: '#f87171',
          badgeBorder: '#7f1d1d',
          badgeLabel: 'Overdue',
          eyebrow: 'Internal Escalation',
          title: `Ticket ${ticketNum}`,
          recipientName: 'Support Team',
          intro: 'This ticket has exceeded its SLA deadline.',
          rows: [
            { label: 'Ticket', value: ticketNum },
            { label: 'Client', value: clientName },
            { label: 'Priority', value: priority, highlight: true },
            { label: 'Help Topic', value: topic },
            { label: 'Due Date', value: dueFormatted },
          ],
          note: 'Immediate escalation and follow-up are required.',
          footer: 'Internal Escalation Notice • IT Department',
        },
        true,
      ),
    };

    this.mailService.sendEmail(payload).subscribe();
  }

  sendStatusEmail(ticket: any, status: string) {
    if (!ticket.Email) return;

    const isResolved = status === 'Resolved';
    const accentColor = isResolved ? '#014421' : '#2563eb';
    const badgeBg = isResolved ? '#ecfdf5' : '#eff6ff';
    const badgeText = isResolved ? '#014421' : '#1d4ed8';
    const badgeBorder = isResolved ? '#a7f3d0' : '#bfdbfe';

    const darkAccent = isResolved ? '#22c55e' : '#3b82f6';
    const darkBadgeBg = isResolved ? '#052e16' : '#172554';
    const darkBadgeText = isResolved ? '#4ade80' : '#60a5fa';
    const darkBadgeBorder = isResolved ? '#14532d' : '#1e3a8a';

    const ticketNum = ticket.TicketNumber || 'N/A';
    const priority = ticket.PriorityLevel || 'N/A';
    const topic = ticket.HelpTopic || 'N/A';
    const clientName = ticket.FullName || 'Customer';

    const payload = {
      to: ticket.Email,
      subject: `Ticket ${status} – ${ticketNum}`,
      body: this.renderEmail(
        {
          accentColor,
          badgeBg,
          badgeText,
          badgeBorder,
          badgeLabel: status,
          eyebrow: 'Ticket Status Update',
          title: `Ticket ${ticketNum}`,
          recipientName: clientName,
          intro: isResolved
            ? 'Your support ticket has been marked as resolved.'
            : 'Your support ticket has been reopened for further work.',
          rows: [
            { label: 'Ticket Number', value: ticketNum },
            { label: 'Status', value: status, highlight: true },
            { label: 'Priority', value: priority },
            { label: 'Help Topic', value: topic },
          ],
          signOff: 'IT Support Team',
          footer: 'Automated status notification • IT Support',
        },
        false,
      ),
      agents: ticket.AgentAssigned ? [ticket.AgentAssigned] : this.agentsCache,
      agentSubject: `${ticketNum} – ${status}`,
      agentBody: this.renderEmail(
        {
          accentColor: darkAccent,
          badgeBg: darkBadgeBg,
          badgeText: darkBadgeText,
          badgeBorder: darkBadgeBorder,
          badgeLabel: status,
          eyebrow: 'Internal Status Update',
          title: `Ticket ${ticketNum}`,
          recipientName: 'Support Team',
          intro: `Ticket status changed to ${status}.`,
          rows: [
            { label: 'Ticket', value: ticketNum },
            { label: 'Client', value: clientName },
            { label: 'Status', value: status, highlight: true },
            { label: 'Priority', value: priority },
            { label: 'Help Topic', value: topic },
          ],
          footer: 'Internal Status Notification • IT Department',
        },
        true,
      ),
    };

    this.mailService.sendEmail(payload).subscribe();
  }

  private renderRows(rows: DetailRow[], isDark: boolean): string {
    const labelColor = isDark ? '#94a3b8' : '#64748b';
    const valueColor = isDark ? '#f1f5f9' : '#0f172a';
    const borderColor = isDark ? '#334155' : '#e2e8f0';

    return rows
      .map((row, idx) => {
        const isLast = idx === rows.length - 1;
        const borderStyle = isLast ? '' : `border-bottom: 1px solid ${borderColor};`;
        const valStyle = row.highlight
          ? `color: ${isDark ? '#fbbf24' : '#0f172a'}; font-weight: 700;`
          : `color: ${valueColor}; font-weight: 500;`;
        const valueClass = isLast ? 'detail-value-last' : 'detail-value';

        return `
          <tr>
            <td class="detail-label" style="padding: 11px 14px; font-size: 13px; color: ${labelColor}; ${borderStyle} width: 130px; vertical-align: top;">
              ${this.escapeHtml(row.label)}
            </td>
            <td class="${valueClass}" style="padding: 11px 14px; font-size: 13px; ${valStyle} ${borderStyle} word-break: break-word;">
              ${this.escapeHtml(row.value)}
            </td>
          </tr>`;
      })
      .join('');
  }

  private renderEmail(cfg: TemplateConfig, isDark: boolean): string {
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

              <p style="margin: 0 0 10px 0; font-size: 15px; line-height: 22px; color: ${greetingColor}; font-weight: 500;">
                Hi ${this.escapeHtml(cfg.recipientName)},
              </p>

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