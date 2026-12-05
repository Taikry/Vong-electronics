import nodemailer from 'nodemailer';
import type { Prisma } from '@prisma/client';
import { getEnv } from '../config/env.js';
import { prisma } from '../config/prisma.js';

export type NotificationEventType =
  | 'NEW_ORDER'
  | 'ORDER_CONFIRMED'
  | 'PAYMENT_VERIFIED'
  | 'NEW_REPAIR_BOOKING'
  | 'REPAIR_STATUS_UPDATE'
  | 'REPAIR_COMPLETED'
  | 'LOW_STOCK_WARNING';

export interface DispatchNotificationInput {
  audience: 'ADMIN' | 'CUSTOMER';
  userId?: string | null;
  eventType: NotificationEventType;
  title: string;
  message: string;
  customerEmail?: string | null;
  metaJson?: Prisma.InputJsonValue;
}

async function sendTelegramMessage(text: string): Promise<void> {
  const env = getEnv();
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_ADMIN_CHAT_ID) return;

  try {
    const url = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`;
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_ADMIN_CHAT_ID,
        text
      })
    });
  } catch (err) {
    console.error('[Notification] Telegram delivery error:', err);
  }
}

async function sendEmailIfConfigured(to: string, subject: string, text: string): Promise<void> {
  const env = getEnv();
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS || !env.SMTP_FROM) return;

  try {
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: env.SMTP_FROM,
      to,
      subject,
      text
    });
  } catch (err) {
    console.error('[Notification] SMTP delivery error:', err);
  }
}

export async function dispatchNotification(input: DispatchNotificationInput): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        audience: input.audience,
        userId: input.userId ?? null,
        eventType: input.eventType,
        title: input.title,
        message: input.message,
        channel: 'WEB',
        metaJson: input.metaJson ?? undefined
      }
    });

    if (input.audience === 'ADMIN') {
      await sendTelegramMessage(`[VONG ELECTRONICS] ${input.title}\n${input.message}`);
    }

    if (input.customerEmail) {
      await sendEmailIfConfigured(input.customerEmail, input.title, input.message);
    }
  } catch (err) {
    console.error('[Notification] Failed to persist/dispatch notification:', err);
  }
}
