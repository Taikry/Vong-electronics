import crypto from 'node:crypto';
import type { PaymentMethod, PaymentStatus } from '@vong/shared';
import { getEnv } from '../config/env.js';

export interface PaymentInitInput {
  orderNumber: string;
  method: PaymentMethod;
  amountUsd: number;
  amountKhr: number;
  currency: 'USD' | 'KHR';
  paymentReference?: string;
}

export interface PaymentInitOutput {
  status: PaymentStatus;
  reference: string | null;
  providerTxnId: string | null;
  qrPayload: string | null;
  integrationConfigured: boolean;
  instructions: {
    km: string;
    en: string;
  };
}

export async function initializePaymentSession(input: PaymentInitInput): Promise<PaymentInitOutput> {
  const env = getEnv();

  if (input.method === 'COD') {
    return {
      status: 'PENDING',
      reference: null,
      providerTxnId: null,
      qrPayload: null,
      integrationConfigured: true,
      instructions: {
        km: 'បង់ប្រាក់ជាសាច់ប្រាក់នៅពេលដឹកជញ្ជូនដល់ទីតាំងរបស់លោកអ្នក។',
        en: 'Pay in cash upon delivery to your specified address.'
      }
    };
  }

  if (input.method === 'PAY_AT_STORE') {
    return {
      status: 'PENDING',
      reference: null,
      providerTxnId: null,
      qrPayload: null,
      integrationConfigured: true,
      instructions: {
        km: 'សូមអញ្ជើញមកបង់ប្រាក់ និងទទួលទំនិញផ្ទាល់នៅហាង VONG ELECTRONICS។',
        en: 'Visit VONG ELECTRONICS directly to complete payment and pick up your order.'
      }
    };
  }

  if (input.method === 'ABA_TRANSFER') {
    return {
      status: 'AWAITING_VERIFICATION',
      reference: input.paymentReference?.trim() || null,
      providerTxnId: null,
      qrPayload: null,
      integrationConfigured: true,
      instructions: {
        km: 'សូមផ្ទេរប្រាក់តាម ABA រួចរង់ចាំបុគ្គលិកយើងខ្ញុំផ្ទៀងផ្ទាត់។ ប្រព័ន្ធមិនបញ្ជាក់ការបង់ប្រាក់ដោយស្វ័យប្រវត្តិទេ។',
        en: 'Complete your ABA transfer and allow staff to verify the transaction reference before confirmation.'
      }
    };
  }

  // KHQR_BAKONG: Never simulate paid success! Only invoke official Bakong endpoint if server credentials exist.
  const khqrReady = Boolean(env.BAKONG_API_BASE_URL && env.BAKONG_API_TOKEN && env.BAKONG_MERCHANT_ID);

  if (!khqrReady) {
    return {
      status: 'AWAITING_VERIFICATION',
      reference: input.paymentReference?.trim() || null,
      providerTxnId: null,
      qrPayload: null,
      integrationConfigured: false,
      instructions: {
        km: 'ការភ្ជាប់ KHQR / Bakong ស្វ័យប្រវត្តិមិនទាន់ត្រូវបានកំណត់រចនាសម្ព័ន្ធនៅលើម៉ាស៊ីនមេទេ។ សូមទាក់ទងហាង ឬផ្ញើលេខយោងផ្ទេរប្រាក់ដើម្បីផ្ទៀងផ្ទាត់។',
        en: 'Automated Bakong KHQR gateway credentials are not yet configured on the server. Staff will verify manual transfer references.'
      }
    };
  }

  const endpoint = `${env.BAKONG_API_BASE_URL.replace(/\/+$/, '')}/khqr/create`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.BAKONG_API_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      merchantId: env.BAKONG_MERCHANT_ID,
      billNumber: input.orderNumber,
      currency: input.currency,
      amount: input.currency === 'KHR' ? input.amountKhr : input.amountUsd
    })
  });

  if (!resp.ok) {
    return {
      status: 'AWAITING_VERIFICATION',
      reference: input.paymentReference?.trim() || null,
      providerTxnId: null,
      qrPayload: null,
      integrationConfigured: false,
      instructions: {
        km: 'មិនអាចបង្កើត KHQR ភ្លាមៗបានទេ។ សូមបញ្ចូលលេខយោងផ្ទេរប្រាក់ ឬទាក់ទងមកហាង។',
        en: 'Unable to initialize live KHQR session right now. Please contact the store or submit a transfer reference for manual verification.'
      }
    };
  }

  const payload = (await resp.json()) as { qrString?: string; md5?: string; transactionId?: string };

  return {
    status: 'AWAITING_VERIFICATION',
    reference: input.paymentReference?.trim() || payload.md5 || null,
    providerTxnId: payload.transactionId ?? payload.md5 ?? null,
    qrPayload: payload.qrString ?? null,
    integrationConfigured: true,
    instructions: {
      km: 'ស្កេន KHQR ដើម្បីបង់ប្រាក់។ ការបញ្ជាទិញនឹងត្រូវបញ្ជាក់បន្ទាប់ពីម៉ាស៊ីនមេផ្ទៀងផ្ទាត់ការទូទាត់ជោគជ័យ។',
      en: 'Scan the KHQR code to pay. Order status updates once server-side verification confirms payment.'
    }
  };
}

export function verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined): boolean {
  const secret = getEnv().BAKONG_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const sigBuf = Buffer.from(signatureHeader);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}
