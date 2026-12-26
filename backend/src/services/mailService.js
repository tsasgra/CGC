import axios from 'axios';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let smtpTransport = null;

function getSmtpTransport() {
  if (!env.smtpHost || !env.smtpUser) return null;
  if (!smtpTransport) {
    smtpTransport = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass
      }
    });
  }
  return smtpTransport;
}

export const mailService = {
  async sendMail({ to, subject, html, text }) {
    // 1. Prefer Resend API if configured
    if (env.resendApiKey) {
      await axios.post(
        'https://api.resend.com/emails',
        {
          from: env.mailFrom,
          to: Array.isArray(to) ? to : [to],
          subject,
          html,
          text
        },
        {
          headers: {
            Authorization: `Bearer ${env.resendApiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );
      return { delivered: true, provider: 'resend' };
    }

    // 2. Fallback to SMTP via Nodemailer
    const transport = getSmtpTransport();
    if (transport) {
      await transport.sendMail({
        from: env.mailFrom,
        to,
        subject,
        html,
        text
      });
      return { delivered: true, provider: 'smtp' };
    }

    // 3. Dev / Test console transport
    if (!env.isTest) {
      console.log(`[MailService:DEV] To=${to} | Subject=${subject}\n${text || html}`);
    }
    return { delivered: true, provider: 'console' };
  },

  async sendPasswordResetEmail({ to, displayName, resetToken }) {
    const resetUrl = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;
    return this.sendMail({
      to,
      subject: 'MiuLearn — Đặt lại mật khẩu của bạn',
      text: `Xin chào ${displayName || 'bạn'},\n\nNhấn vào liên kết sau để đặt lại mật khẩu (hết hạn sau 15 phút):\n${resetUrl}\n\nNếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.`,
      html: `<p>Xin chào <strong>${displayName || 'bạn'}</strong>,</p><p>Nhấn vào liên kết sau để đặt lại mật khẩu (có hiệu lực trong 15 phút):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`
    });
  },

  async sendOverdueSummaryEmail({ to, displayName, overdueItems }) {
    const lines = overdueItems
      .map((item) => `- [${item.courseTitle}] ${item.topicCode} ${item.topicTitle} (trễ ${item.daysOverdue} ngày)`)
      .join('\n');
    return this.sendMail({
      to,
      subject: `MiuLearn — Bạn có ${overdueItems.length} bài học quá hạn cần xếp lại lịch`,
      text: `Xin chào ${displayName},\n\nCác bài học sau đã quá hạn:\n${lines}\n\nMở MiuLearn để dời sang ngày mai hoặc điều chỉnh lịch học: ${env.frontendUrl}`
    });
  },

  async sendStudyReminderEmail({ to, displayName, tasks, availableMinutes }) {
    const lines = tasks
      .map((t) => `- [${t.courseTitle}] ${t.topicCode} ${t.title} (${t.estimatedMinutes} phút)`)
      .join('\n');
    return this.sendMail({
      to,
      subject: `MiuLearn — Lịch học hôm nay của bạn (${availableMinutes} phút)`,
      text: `Xin chào ${displayName},\n\nHôm nay bạn có ${availableMinutes} phút học với các chủ đề:\n${lines}\n\nBắt đầu học ngay tại: ${env.frontendUrl}`
    });
  }
};
