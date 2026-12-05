import { useI18n } from '../i18n';
import { useSettings } from '../contexts/SettingsContext';
import { SeoHead } from '../lib/seo';

export function TermsPage() {
  const { lang, pick } = useI18n();
  const { settings } = useSettings();
  const warrantyPolicy = pick(settings.warrantyPolicyKm, settings.warrantyPolicyEn);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <SeoHead
        title={lang === 'km' ? 'លក្ខខណ្ឌប្រើប្រាស់' : 'Terms and Conditions'}
        description="Terms and Conditions - VONG ELECTRONICS"
        canonicalPath="/terms"
      />
      <h1 className="text-3xl font-extrabold text-white">
        {lang === 'km' ? 'លក្ខខណ្ឌប្រើប្រាស់ និងការធានា' : 'Terms & Conditions'}
      </h1>
      <div className="space-y-4 rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-6 text-sm leading-relaxed text-[#A7B5AC]">
        <p>
          {lang === 'km'
            ? 'តម្លៃទំនិញ និងភាពមានក្នុងស្តុកត្រូវបានផ្ទៀងផ្ទាត់ដោយម៉ាស៊ីនមេនៅពេលបញ្ជាទិញ។ ការបង់ប្រាក់តាមផ្ទេរធនាគារ និង KHQR ត្រូវរង់ចាំការផ្ទៀងផ្ទាត់ជាក់ស្តែង។'
            : 'Product pricing and stock availability are validated server-side at checkout. Bank transfers and KHQR payments require verified confirmation before marking orders paid.'}
        </p>
        <p>
          {lang === 'km'
            ? 'សម្រាប់សេវាកម្មជួសជុល ជាងជំនាញនឹងត្រួតពិនិត្យ និងផ្តល់ការប៉ាន់ស្មានតម្លៃមុនពេលផ្លាស់ប្តូរគ្រឿងបន្លាស់សំខាន់ៗ។'
            : 'For repair bookings, technicians inspect the bicycle and record inspection notes and estimated costs prior to major component replacements.'}
        </p>
        {warrantyPolicy && (
          <div className="mt-4 rounded-xl border border-[#10B981]/25 bg-[#14221B] p-4 text-white">
            <h2 className="font-bold text-[#34D399]">
              {lang === 'km' ? 'គោលការណ៍ធានារបស់ហាង' : 'Store Warranty Policy'}
            </h2>
            <p className="mt-2 whitespace-pre-line text-[#A7B5AC]">{warrantyPolicy}</p>
          </div>
        )}
      </div>
    </div>
  );
}
