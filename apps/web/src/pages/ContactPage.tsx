import React, { useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';
import { apiRequest } from '../lib/api';
import { SeoHead } from '../lib/seo';

export function ContactPage() {
  const { lang, pick, t } = useI18n();
  const { settings } = useSettings();
  const { notify } = useToast();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const address = pick(settings.streetAddressKm, settings.streetAddressEn);
  const hours = pick(settings.businessHoursKm, settings.businessHoursEn);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/contact', {
        method: 'POST',
        body: { name, phone, subject, message }
      });
      notify(
        lang === 'km' ? 'បានផ្ញើសារជោគជ័យ! ក្រុមការងារនឹងទាក់ទងទៅលោកអ្នកវិញ។' : 'Inquiry sent successfully.',
        'success'
      );
      setName('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <SeoHead
        title={t.nav.contact}
        description={`Contact ${settings.businessName} - Phone ${settings.phone}`}
        canonicalPath="/contact"
      />

      <h1 className="text-3xl font-extrabold text-white">{t.nav.contact}</h1>
      <p className="mt-2 text-sm text-[#A7B5AC]">
        {lang === 'km' ? settings.taglineKm : settings.taglineEn}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <a
            href={`tel:${settings.phone}`}
            className="flex items-center justify-between rounded-2xl border border-[#10B981]/30 bg-[#14221B] p-5 hover:border-[#34D399]"
          >
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-[#10B981]" />
              <div>
                <p className="text-xs text-[#A7B5AC]">{t.buttons.callNow}</p>
                <p className="text-base font-extrabold text-white">{settings.phone}</p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-[#34D399]" />
          </a>

          <a
            href={settings.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-5 hover:border-[#34D399]"
          >
            <div className="flex items-center gap-3">
              <MessageCircle className="h-5 w-5 text-[#10B981]" />
              <div>
                <p className="text-xs text-[#A7B5AC]">Telegram</p>
                <p className="text-sm font-bold text-white">@kreusna4015</p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-[#34D399]" />
          </a>

          <a
            href={settings.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-5 hover:border-[#34D399]"
          >
            <div>
              <p className="text-xs text-[#A7B5AC]">Facebook</p>
              <p className="text-sm font-bold text-white">{settings.businessName}</p>
            </div>
            <ExternalLink className="h-4 w-4 text-[#34D399]" />
          </a>

          <a
            href={settings.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-5 hover:border-[#34D399]"
          >
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-[#10B981]" />
              <div>
                <p className="text-xs text-[#A7B5AC]">Google Maps</p>
                <p className="text-sm font-bold text-white">
                  {lang === 'km' ? 'បើកផែនទីទីតាំងហាង' : 'Open Store Location'}
                </p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-[#34D399]" />
          </a>

          {(settings.email || address || hours) && (
            <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#101A15] p-5 text-sm text-[#A7B5AC]">
              {settings.email && (
                <p className="flex items-center gap-2 text-white">
                  <Mail className="h-4 w-4 text-[#10B981]" />
                  {settings.email}
                </p>
              )}
              {address && (
                <p className="flex items-start gap-2 text-white">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  {address}
                </p>
              )}
              {hours && (
                <p className="flex items-start gap-2 text-white">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  {hours}
                </p>
              )}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="ios-card space-y-4 rounded-[26px] p-6 sm:p-8 lg:col-span-7"
        >
          <h2 className="text-xl font-bold text-white">
            {lang === 'km' ? 'ផ្ញើសារមកកាន់យើង' : 'Send Us a Message'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="sr-only">Name</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'km' ? 'ឈ្មោះ *' : 'Your Name *'}
                className="ios-input w-full px-4 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className="sr-only">Phone</label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={lang === 'km' ? 'លេខទូរស័ព្ទ *' : 'Phone Number *'}
                className="ios-input w-full px-4 py-2.5 text-sm text-white"
              />
            </div>
          </div>
          <div>
            <label htmlFor="contact-subject" className="sr-only">Subject</label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={lang === 'km' ? 'ប្រធានបទ *' : 'Subject *'}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="contact-message" className="sr-only">Message</label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={lang === 'km' ? 'សាររបស់លោកអ្នក *' : 'Message *'}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="ios-press rounded-full bg-[#10B981] px-6 py-3 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399]"
          >
            {submitting ? t.common.loading : t.buttons.contactUs}
          </button>
        </form>
      </div>
    </div>
  );
}
