'use client';
import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import { Save, ExternalLink, ShieldCheck, Plus, Trash2 } from 'lucide-react';
import Footer from '@/components/frontend/Footer';
import {
  defaultFooterSettings,
  type FooterLink,
  type FooterSection,
  type FooterSettings,
  type FooterSocialPlatform,
} from '@/lib/footerSettings';

interface StudentAccountPolicy {
  allowStudentPasswordChange: boolean;
  requirePasswordUpdateOnFirstLogin: boolean;
  minPasswordLength: number;
  requireNumber: boolean;
  requireSpecialChar: boolean;
  maxFailedAttempts: number;
  lockoutDurationMinutes: number;
  emailOtpEnabled: boolean;
  phoneOtpEnabled: boolean;
  defaultVerificationMethod: string;
}

export default function SettingsPage() {
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // Student Account Policy State
  const [studentPolicy, setStudentPolicy] = useState<StudentAccountPolicy>({
    allowStudentPasswordChange: true,
    requirePasswordUpdateOnFirstLogin: true,
    minPasswordLength: 8,
    requireNumber: true,
    requireSpecialChar: true,
    maxFailedAttempts: 5,
    lockoutDurationMinutes: 15,
    emailOtpEnabled: true,
    phoneOtpEnabled: true,
    defaultVerificationMethod: 'email',
  });
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [policySaved, setPolicySaved] = useState(false);
  const [footerSettings, setFooterSettings] = useState<FooterSettings>(defaultFooterSettings);
  const [savingFooter, setSavingFooter] = useState(false);
  const [footerSaved, setFooterSaved] = useState(false);
  const [footerError, setFooterError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  useEffect(() => {
    axios.get('/api/settings/homepage').then(r => setForm(r.data));

    axios
      .get<FooterSettings>('/api/settings/footer?mode=draft')
      .then(r => setFooterSettings(r.data))
      .catch(() => setFooterError('Unable to load saved footer settings.'));

    axios
      .get('/api/admin/students/settings', { headers })
      .then(r => {
        if (r.data?.policy) setStudentPolicy(r.data.policy);
      })
      .catch(() => {});
  }, [headers]);

  const handleSave = async () => {
    setSaving(true);
    await axios.post('/api/settings/homepage', form, { headers });
    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleSavePolicy = async () => {
    setSavingPolicy(true);
    try {
      await axios.post('/api/admin/students/settings', studentPolicy, { headers });
      setPolicySaved(true);
      setTimeout(() => setPolicySaved(false), 3000);
    } catch {
      alert('Failed to save student account policies.');
    } finally {
      setSavingPolicy(false);
    }
  };

  const updateFooterSection = (sectionIndex: number, patch: Partial<FooterSection>) => {
    setFooterSettings(current => ({
      ...current,
      sections: current.sections.map((section, index) =>
        index === sectionIndex ? { ...section, ...patch } : section
      ),
    }));
  };

  const updateFooterLink = (
    sectionIndex: number,
    linkIndex: number,
    patch: Partial<FooterLink>
  ) => {
    setFooterSettings(current => ({
      ...current,
      sections: current.sections.map((section, index) =>
        index === sectionIndex
          ? {
              ...section,
              links: section.links.map((link, itemIndex) =>
                itemIndex === linkIndex ? { ...link, ...patch } : link
              ),
            }
          : section
      ),
    }));
  };

  const updateSocialLink = (platform: FooterSocialPlatform, patch: { url?: string; enabled?: boolean }) => {
    setFooterSettings(current => ({
      ...current,
      socialLinks: {
        ...current.socialLinks,
        [platform]: { ...current.socialLinks[platform], ...patch },
      },
    }));
  };

  const updateContactItem = (index: number, patch: Partial<FooterSettings['contactItems'][number]>) => {
    setFooterSettings(current => ({ ...current, contactItems: current.contactItems.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));
  };

  const handleSaveFooter = async () => {
    setSavingFooter(true);
    setFooterError('');
    try {
      const response = await axios.post('/api/settings/footer', { ...footerSettings, __mode: 'draft' }, { headers });
      setFooterSettings(response.data.settings);
      setFooterSaved(true);
      setTimeout(() => setFooterSaved(false), 3000);
    } catch {
      setFooterError('Failed to save footer settings. Please check your Admin access and try again.');
    } finally {
      setSavingFooter(false);
    }
  };

  const handlePublishFooter = async () => {
    setSavingFooter(true);
    setFooterError('');
    try {
      const response = await axios.post('/api/settings/footer', { ...footerSettings, __mode: 'publish' }, { headers });
      setFooterSettings(response.data.settings);
      setFooterSaved(true);
      setTimeout(() => setFooterSaved(false), 3000);
    } catch {
      setFooterError('Failed to publish footer settings. Please check your Admin access and try again.');
    } finally {
      setSavingFooter(false);
    }
  };

  const handleResetFooter = async () => {
    setFooterError('');
    try {
      const response = await axios.get<FooterSettings>('/api/settings/footer?mode=draft');
      setFooterSettings(response.data);
    } catch {
      setFooterError('Unable to reset footer draft.');
    }
  };

  const inputClass = "w-full border border-gray-300 rounded-xl px-4 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-400";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <AdminLayout title="Settings">
      <div className="space-y-8 max-w-4xl">
        <section className="bg-white rounded-2xl shadow p-5 sm:p-8 border border-gray-100 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Footer Settings</h2>
            <p className="text-sm text-gray-600 mt-1">
              Configure the public footer contact details, link sections, social accounts and copyright.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {([
              ['siteName', 'Website name'],
              ['tagline', 'Tagline'],
              ['phone', 'Phone number'],
              ['whatsapp', 'WhatsApp number'],
              ['email', 'Email address'],
            ] as const).map(([field, label]) => (
              <label key={field} className="block text-sm font-medium text-gray-700">
                {label}
                <input
                  value={footerSettings[field]}
                  onChange={event => setFooterSettings(current => ({
                    ...current,
                    [field]: event.target.value,
                  }))}
                  className={`${inputClass} mt-1`}
                />
              </label>
            ))}
            <label className="block text-sm font-medium text-gray-700 sm:col-span-2">
              Office address
              <input
                value={footerSettings.address}
                onChange={event => setFooterSettings(current => ({ ...current, address: event.target.value }))}
                className={`${inputClass} mt-1`}
              />
            </label>
            <label className="block text-sm font-medium text-gray-700 sm:col-span-2">
              Footer description
              <textarea
                rows={3}
                value={footerSettings.description}
                onChange={event => setFooterSettings(current => ({ ...current, description: event.target.value }))}
                className={`${inputClass} mt-1`}
              />
            </label>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">Social links</h3>
            {([
              ['instagram', 'Instagram'],
              ['youtube', 'YouTube'],
              ['facebook', 'Facebook'],
              ['linkedin', 'LinkedIn'],
              ['x', 'X'],
            ] as const).map(([platform, label]) => (
              <div key={platform} className="grid grid-cols-1 sm:grid-cols-[1fr_auto] items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                <label className="block text-sm font-medium text-gray-700">
                  {label} URL
                  <input
                    type="url"
                    value={footerSettings.socialLinks[platform].url}
                    onChange={event => updateSocialLink(platform, { url: event.target.value })}
                    className={`${inputClass} mt-1`}
                    placeholder="https://"
                  />
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={footerSettings.socialLinks[platform].enabled}
                    onChange={event => updateSocialLink(platform, { enabled: event.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600"
                  />
                  Enabled
                </label>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold text-gray-900">Contact information</h3><p className="text-xs text-gray-500">Empty or disabled items are hidden from the public footer.</p></div><button type="button" onClick={() => setFooterSettings(current => ({ ...current, contactItems: [...current.contactItems, { id: `contact-${Date.now()}`, label: 'New contact', value: '', icon: 'circle', action: 'text', enabled: true, order: current.contactItems.length + 1 }] }))} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700"><Plus size={15} /> Add contact</button></div>
            {footerSettings.contactItems.map((item, index) => <div key={item.id} className="grid gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:grid-cols-[1fr_1.3fr_0.8fr_0.8fr_auto]"><input aria-label="Contact label" value={item.label} onChange={event => updateContactItem(index, { label: event.target.value })} placeholder="Label" className={inputClass} /><input aria-label="Contact value" value={item.value} onChange={event => updateContactItem(index, { value: event.target.value })} placeholder="Value" className={inputClass} /><select aria-label="Contact action" value={item.action} onChange={event => updateContactItem(index, { action: event.target.value as FooterSettings['contactItems'][number]['action'] })} className={inputClass}><option value="text">Text</option><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="map">Map</option><option value="link">Link</option></select><label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={item.enabled} onChange={event => updateContactItem(index, { enabled: event.target.checked })} /> Enabled</label><button type="button" onClick={() => setFooterSettings(current => ({ ...current, contactItems: current.contactItems.filter((_, itemIndex) => itemIndex !== index) }))} className="p-2 text-red-600"><Trash2 size={17} /></button></div>)}
          </div>

          <div className="grid gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2"><label className="inline-flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={footerSettings.newsletter.enabled} onChange={event => setFooterSettings(current => ({ ...current, newsletter: { ...current.newsletter, enabled: event.target.checked } }))} /> Enable newsletter</label><label className="inline-flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={footerSettings.appearance.showGoldAccent} onChange={event => setFooterSettings(current => ({ ...current, appearance: { ...current.appearance, showGoldAccent: event.target.checked } }))} /> Show gold decorative accent</label><label className="block text-sm font-medium text-gray-700">Newsletter title<input value={footerSettings.newsletter.title} onChange={event => setFooterSettings(current => ({ ...current, newsletter: { ...current.newsletter, title: event.target.value } }))} className={`${inputClass} mt-1`} /></label><label className="block text-sm font-medium text-gray-700">Newsletter description<input value={footerSettings.newsletter.description} onChange={event => setFooterSettings(current => ({ ...current, newsletter: { ...current.newsletter, description: event.target.value } }))} className={`${inputClass} mt-1`} /></label><label className="block text-sm font-medium text-gray-700">Footer background<input value={footerSettings.appearance.backgroundColor} onChange={event => setFooterSettings(current => ({ ...current, appearance: { ...current.appearance, backgroundColor: event.target.value } }))} className={`${inputClass} mt-1`} /></label><label className="block text-sm font-medium text-gray-700">Accent colour<input value={footerSettings.appearance.accentColor} onChange={event => setFooterSettings(current => ({ ...current, appearance: { ...current.appearance, accentColor: event.target.value } }))} className={`${inputClass} mt-1`} /></label></div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-gray-900">Footer link sections</h3>
                <p className="text-xs text-gray-500">Use site-relative paths or HTTPS URLs.</p>
              </div>
              <button
                type="button"
                onClick={() => setFooterSettings(current => ({
                  ...current,
                  sections: [...current.sections, { title: 'New section', links: [] }],
                }))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                <Plus size={15} /> Add section
              </button>
            </div>

            {footerSettings.sections.map((section, sectionIndex) => (
              <div key={sectionIndex} className="rounded-xl border border-gray-200 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    aria-label="Section title"
                    value={section.title}
                    onChange={event => updateFooterSection(sectionIndex, { title: event.target.value })}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${section.title} section`}
                    onClick={() => setFooterSettings(current => ({
                      ...current,
                      sections: current.sections.filter((_, index) => index !== sectionIndex),
                    }))}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
                {section.links.map((link, linkIndex) => (
                  <div key={linkIndex} className="grid grid-cols-1 sm:grid-cols-[1fr_1.5fr_auto] gap-2 items-center">
                    <input
                      aria-label="Link label"
                      value={link.label}
                      onChange={event => updateFooterLink(sectionIndex, linkIndex, { label: event.target.value })}
                      placeholder="Link label"
                      className={inputClass}
                    />
                    <input
                      aria-label="Link URL"
                      value={link.href}
                      onChange={event => updateFooterLink(sectionIndex, linkIndex, { href: event.target.value })}
                      placeholder="/path or https://"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      aria-label={`Remove ${link.label || 'link'}`}
                      onClick={() => updateFooterSection(sectionIndex, {
                        links: section.links.filter((_, index) => index !== linkIndex),
                      })}
                      className="justify-self-start sm:justify-self-center p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => updateFooterSection(sectionIndex, {
                    links: [...section.links, { label: '', href: '' }],
                  })}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900"
                >
                  <Plus size={15} /> Add link
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-sm font-medium text-gray-700 sm:col-span-2">
              Copyright text
              <input
                value={footerSettings.copyrightText}
                onChange={event => setFooterSettings(current => ({ ...current, copyrightText: event.target.value }))}
                className={`${inputClass} mt-1`}
              />
            </label>
            <label className="block text-sm font-medium text-gray-700 sm:col-span-2">
              Trust statement
              <input
                value={footerSettings.trustStatement}
                onChange={event => setFooterSettings(current => ({ ...current, trustStatement: event.target.value }))}
                className={`${inputClass} mt-1`}
              />
            </label>
            {footerSettings.legalLinks.map((link, index) => (
              <div key={index} className="grid grid-cols-2 gap-2">
                <input
                  aria-label="Legal link label"
                  value={link.label}
                  onChange={event => setFooterSettings(current => ({
                    ...current,
                    legalLinks: current.legalLinks.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, label: event.target.value } : item
                    ),
                  }))}
                  className={inputClass}
                />
                <input
                  aria-label="Legal link URL"
                  value={link.href}
                  onChange={event => setFooterSettings(current => ({
                    ...current,
                    legalLinks: current.legalLinks.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, href: event.target.value } : item
                    ),
                  }))}
                  className={inputClass}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleSaveFooter}
              disabled={savingFooter}
              className="flex items-center gap-2 bg-[#10284B] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#0B1E38] transition disabled:opacity-60"
            >
              <Save size={18} />
              {savingFooter ? 'Saving...' : 'Save Draft'}
            </button>
            <button type="button" onClick={handleResetFooter} className="rounded-xl border border-gray-300 px-5 py-3 font-bold text-gray-700 hover:bg-gray-50">Reset</button>
            <button type="button" onClick={handlePublishFooter} disabled={savingFooter} className="flex items-center gap-2 rounded-xl bg-[#EAAA16] px-6 py-3 font-bold text-[#10264B] hover:bg-[#d8960e] disabled:opacity-60"><ShieldCheck size={18} /> Publish</button>
            {footerSaved && <p role="status" className="text-green-700 text-sm font-medium">Footer settings saved.</p>}
            {footerError && <p role="alert" className="text-red-700 text-sm font-medium">{footerError}</p>}
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 p-3"><div className="mb-3 flex items-center justify-between"><div><h3 className="font-bold text-gray-900">Live preview</h3><p className="text-xs text-gray-500">Uses the same public Footer component with the current draft.</p></div><span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">Draft preview</span></div><div className="max-h-[620px] overflow-auto rounded-xl"><Footer previewSettings={footerSettings} /></div></div>
        </section>

        {/* Card 1: Homepage & Contact Settings */}
        <div className="bg-white rounded-2xl shadow p-8 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800">Global Settings</h3>
            <a href="/admin/homepage" className="flex items-center gap-1 text-sm text-green-600 hover:underline">
              <ExternalLink size={14} /> Full Homepage Settings
            </a>
          </div>

          <div className="space-y-4">
            {[
              { key: 'siteName', label: 'Website Name', placeholder: 'StudyAxis' },
              { key: 'phone', label: 'Phone Number', placeholder: '+91 98765 43210' },
              { key: 'whatsapp', label: 'WhatsApp Number', placeholder: '919876543210' },
              { key: 'email', label: 'Email Address', placeholder: 'info@studyaxis.in' },
              { key: 'address', label: 'Office Address', placeholder: 'Mangalore, Karnataka' },
            ].map(f => (
              <div key={f.key}>
                <label className={labelClass}>{f.label}</label>
                <input placeholder={f.placeholder} value={String(form[f.key] ?? '')}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  className={inputClass} />
              </div>
            ))}

            <button onClick={handleSave} disabled={saving}
              className="flex items-center gap-2 bg-green-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 transition disabled:opacity-60 mt-2">
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
            {saved && <p className="text-green-600 text-sm font-medium">✅ Settings saved!</p>}
          </div>
        </div>

        {/* Card 2: Student Account & Password Policies */}
        <div className="bg-white rounded-2xl shadow p-8 border border-gray-100 space-y-6">
          <div className="flex items-center gap-2.5 border-b border-gray-100 pb-4">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Student Account & Password Policies</h3>
              <p className="text-xs text-gray-500">Configure global credential rules, verification requirements, and account lockouts.</p>
            </div>
          </div>

          <div className="space-y-5 text-sm">
            {/* Toggle 1: Allow students to change password */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
              <div>
                <p className="font-bold text-gray-800">Allow students to change their password</p>
                <p className="text-xs text-gray-500">When disabled, students cannot self-change passwords through their portal settings.</p>
              </div>
              <input
                type="checkbox"
                checked={studentPolicy.allowStudentPasswordChange !== false}
                onChange={e => setStudentPolicy({ ...studentPolicy, allowStudentPasswordChange: e.target.checked })}
                className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Toggle 2: First Login Password Policy */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
              <div>
                <p className="font-bold text-gray-800">Require password update for admin-created accounts</p>
                <p className="text-xs text-gray-500">Every admin-provisioned account must replace its temporary password on first login.</p>
              </div>
              <input
                type="checkbox"
                checked={studentPolicy.requirePasswordUpdateOnFirstLogin !== false}
                onChange={e => setStudentPolicy({ ...studentPolicy, requirePasswordUpdateOnFirstLogin: e.target.checked })}
                className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Numbers: Security parameters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Minimum Password Length</label>
                <input
                  type="number"
                  min={8}
                  max={32}
                  value={studentPolicy.minPasswordLength || 8}
                  onChange={e => setStudentPolicy({ ...studentPolicy, minPasswordLength: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Max Failed Login Attempts</label>
                <input
                  type="number"
                  min={3}
                  max={10}
                  value={studentPolicy.maxFailedAttempts || 5}
                  onChange={e => setStudentPolicy({ ...studentPolicy, maxFailedAttempts: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Lockout Duration (Minutes)</label>
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={studentPolicy.lockoutDurationMinutes || 15}
                  onChange={e => setStudentPolicy({ ...studentPolicy, lockoutDurationMinutes: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs bg-white"
                />
              </div>
            </div>

            {/* Verification Method Availability */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-3">
              <p className="font-bold text-gray-800">Registration Verification Options</p>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={studentPolicy.emailOtpEnabled !== false}
                    onChange={e => setStudentPolicy({ ...studentPolicy, emailOtpEnabled: e.target.checked })}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs font-medium text-gray-700">Email OTP Enabled</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={studentPolicy.phoneOtpEnabled !== false}
                    onChange={e => setStudentPolicy({ ...studentPolicy, phoneOtpEnabled: e.target.checked })}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs font-medium text-gray-700">Phone OTP Enabled</span>
                </label>
              </div>
            </div>

            <button
              onClick={handleSavePolicy}
              disabled={savingPolicy}
              className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-60"
            >
              <Save size={18} />
              {savingPolicy ? 'Saving...' : 'Save Student Policies'}
            </button>
            {policySaved && <p className="text-green-600 text-sm font-medium">✅ Student policies saved successfully!</p>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
