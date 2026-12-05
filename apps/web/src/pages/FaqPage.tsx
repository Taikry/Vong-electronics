import { useI18n } from '../i18n';
import { useSettings } from '../contexts/SettingsContext';
import { SeoHead } from '../lib/seo';

export function FaqPage() {
  const { lang, t } = useI18n();
  const { settings } = useSettings();

  const items =
    lang === 'km'
      ? [
          {
            q: 'តើហាង VONG ELECTRONICS ផ្តល់សេវាកម្មអ្វីខ្លះ?',
            a: 'យើងលក់កង់អាគុយ អាគុយ ម៉ូទ័រ ដុំភ្លើង ឆ្នាំងសាក គ្រឿងបន្លាស់ និងផ្តល់សេវាជួសជុលកង់អាគុយគ្រប់ប្រភេទ។'
          },
          {
            q: 'តើត្រូវតាមដានស្ថានភាពជួសជុលដោយរបៀបណា?',
            a: 'ចូលទៅកាន់ទំព័រ "តាមដានការជួសជុល" រួចបញ្ចូលលេខកូដកក់ (ឧ. VE-REP-...) និងលេខទូរស័ព្ទដែលបានកក់។'
          },
          {
            q: 'តើតម្លៃទំនិញអាចបង្ហាញជាប្រាក់រៀល និងដុល្លារបានទេ?',
            a: 'បាន! លោកអ្នកអាចប្តូររវាង USD និង KHR នៅរបារខាងលើគេហទំព័រ។'
          },
          {
            q: 'តើទាក់ទងហាងផ្ទាល់តាមណា?',
            a: `ទូរស័ព្ទ: ${settings.phone} ឬ Telegram (@kreusna4015) និងផែនទី Google Maps។`
          }
        ]
      : [
          {
            q: 'What products and services does VONG ELECTRONICS offer?',
            a: 'We sell electric bicycles, lithium and lead-acid batteries, motors, controllers, chargers, spare parts, accessories, and provide comprehensive electric bicycle repairs.'
          },
          {
            q: 'How do I track my repair status?',
            a: 'Open the Track Repair page and verify using both your unique booking number and phone number.'
          },
          {
            q: 'Can I view prices in both USD and KHR?',
            a: 'Yes, use the USD / KHR currency switcher in the top bar anytime.'
          },
          {
            q: 'How do I contact support?',
            a: `Call ${settings.phone}, message us on Telegram, or open our store location via Google Maps.`
          }
        ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <SeoHead title={t.nav.faq} description="Frequently Asked Questions" canonicalPath="/faq" />
      <h1 className="text-3xl font-extrabold text-white">{t.home.faqTitle}</h1>
      <div className="mt-8 space-y-4">
        {items.map((item, idx) => (
          <div key={idx} className="rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-6">
            <h2 className="text-lg font-bold text-[#34D399]">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A7B5AC]">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
