import { useI18n } from '../i18n';
import { useSettings } from '../contexts/SettingsContext';
import { SeoHead } from '../lib/seo';

export function PrivacyPolicyPage() {
  const { lang } = useI18n();
  const { settings } = useSettings();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <SeoHead
        title={lang === 'km' ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
        description="Privacy Policy - VONG ELECTRONICS"
        canonicalPath="/privacy-policy"
      />
      <h1 className="text-3xl font-extrabold text-white">
        {lang === 'km' ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
      </h1>
      <div className="space-y-4 rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-6 text-sm leading-relaxed text-[#A7B5AC]">
        <p>
          {lang === 'km'
            ? `${settings.businessName} ការពារទិន្នន័យផ្ទាល់ខ្លួនរបស់អតិថិជនយ៉ាងតឹងរ៉ឹង។ ឈ្មោះ លេខទូរស័ព្ទ អាសយដ្ឋានដឹកជញ្ជូន និងរូបភាពជួសជុលត្រូវបានប្រើសម្រាប់តែការបំពេញការបញ្ជាទិញ និងសេវាជួសជុលប៉ុណ្ណោះ។`
            : `${settings.businessName} protects customer personal information strictly. Names, phone numbers, delivery addresses, and repair submission photos are used solely to fulfill orders and manage repair services.`}
        </p>
        <p>
          {lang === 'km'
            ? 'ទិន្នន័យអតិថិជនមិនត្រូវបានបង្ហាញជាសាធារណៈឡើយ។ ការតាមដានស្ថានភាពជួសជុល និងការបញ្ជាទិញទាមទារការផ្ទៀងផ្ទាត់លេខកូដ និងលេខទូរស័ព្ទ ឬគណនីផ្ទាល់ខ្លួន។'
            : 'Customer records are never exposed publicly. Order and repair tracking require matching verification credentials or authenticated ownership.'}
        </p>
        <p>
          {lang === 'km' ? `ទំនាក់ទំនង: ${settings.phone}` : `Contact: ${settings.phone}`}
        </p>
      </div>
    </div>
  );
}
