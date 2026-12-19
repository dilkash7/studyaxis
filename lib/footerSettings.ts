export type FooterSocialPlatform = 'instagram' | 'youtube' | 'facebook' | 'linkedin' | 'x';

export interface FooterLink { label: string; href: string; enabled?: boolean; openInNewTab?: boolean; order?: number; }
export interface FooterSection { title: string; links: FooterLink[]; enabled?: boolean; collapsibleOnMobile?: boolean; order?: number; }
export interface FooterSocialLink { label: string; url: string; enabled: boolean; openInNewTab: boolean; order: number; }
export interface FooterContactItem { id: string; label: string; value: string; icon: string; action: 'phone' | 'whatsapp' | 'email' | 'map' | 'link' | 'text'; href?: string; enabled: boolean; order: number; }
export interface FooterServiceHighlight { label: string; icon: string; enabled: boolean; order: number; }
export interface FooterSettings {
  siteName: string; logoUrl: string; tagline: string; description: string;
  phone: string; whatsapp: string; email: string; address: string;
  contactItems: FooterContactItem[];
  socialLinks: Record<FooterSocialPlatform, FooterSocialLink>;
  sections: FooterSection[]; legalLinks: FooterLink[];
  serviceHighlights: FooterServiceHighlight[];
  newsletter: { enabled: boolean; title: string; description: string; placeholder: string; buttonText: string };
  appearance: { backgroundColor: string; accentColor: string; textColor: string; showGoldAccent: boolean; contentWidth: 'standard' | 'wide'; mobileCollapsible: boolean };
  copyrightText: string; trustStatement: string; showMadeInIndia: boolean;
}

const DEFAULT_FOOTER_SETTINGS: FooterSettings = {
  siteName: 'StudyAxis', logoUrl: '/images/studyaxis-logo.png', tagline: 'Guiding Your Future, The Right Way.',
  description: 'India’s trusted platform for college admissions, courses, and personalised guidance for higher education in India and abroad.',
  phone: '', whatsapp: '', email: '', address: '',
  contactItems: [],
  socialLinks: {
    instagram: { label: 'Instagram', url: '', enabled: false, openInNewTab: true, order: 1 },
    youtube: { label: 'YouTube', url: '', enabled: false, openInNewTab: true, order: 2 },
    facebook: { label: 'Facebook', url: '', enabled: false, openInNewTab: true, order: 3 },
    linkedin: { label: 'LinkedIn', url: '', enabled: false, openInNewTab: true, order: 4 },
    x: { label: 'X', url: '', enabled: false, openInNewTab: true, order: 5 },
  },
  sections: [
    { title: 'Quick Links', links: [{ label: 'Home', href: '/' }, { label: 'Study in India', href: '/india' }, { label: 'Study Abroad', href: '/abroad' }, { label: 'Courses', href: '/india/colleges?course=engineering' }, { label: 'Colleges', href: '/india/colleges' }, { label: 'Admission Guidance', href: '/india#enquiry' }, { label: 'Enquiry', href: '/enquiry' }], collapsibleOnMobile: true, enabled: true, order: 1 },
    { title: 'Popular Courses', links: [{ label: 'Engineering', href: '/india/colleges?course=engineering' }, { label: 'Medical', href: '/india/colleges?course=medical' }, { label: 'Management (MBA)', href: '/india/colleges?course=management' }, { label: 'BCA / MCA', href: '/india/colleges?course=computer' }, { label: 'B.Sc / M.Sc', href: '/india/colleges?course=science' }, { label: 'B.Com / M.Com', href: '/india/colleges?course=management' }, { label: 'Nursing', href: '/india/colleges?course=medical' }], collapsibleOnMobile: true, enabled: true, order: 2 },
    { title: 'Support', links: [{ label: 'About StudyAxis', href: '/#why-choose' }, { label: 'Contact Us', href: '/india#enquiry' }, { label: 'FAQs', href: '/india#faq' }, { label: 'How It Works', href: '/india#how-it-works' }, { label: 'Privacy Policy', href: '/privacy' }, { label: 'Terms & Conditions', href: '/terms' }, { label: 'Sitemap', href: '/sitemap.xml' }], collapsibleOnMobile: true, enabled: true, order: 3 },
  ],
  legalLinks: [{ label: 'Privacy Policy', href: '/privacy' }, { label: 'Terms & Conditions', href: '/terms' }],
  serviceHighlights: [{ label: 'Discover Top Colleges', icon: 'graduation-cap', enabled: true, order: 1 }, { label: 'Expert Counselling', icon: 'users', enabled: true, order: 2 }, { label: 'Admission Support', icon: 'clipboard', enabled: true, order: 3 }, { label: 'Trusted & Verified', icon: 'shield', enabled: true, order: 4 }],
  newsletter: { enabled: true, title: 'Stay Updated with StudyAxis', description: 'Get the latest college updates, admission alerts and study guides.', placeholder: 'Enter your email address', buttonText: 'Subscribe' },
  appearance: { backgroundColor: '#0B1D3A', accentColor: '#EAAA16', textColor: '#CBD5E1', showGoldAccent: true, contentWidth: 'wide', mobileCollapsible: true },
  copyrightText: 'All Rights Reserved.', trustStatement: 'A Trusted Education Platform for India & Abroad', showMadeInIndia: true,
};

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function text(value: unknown, fallback: string, maxLength: number): string { return typeof value === 'string' ? value.trim().slice(0, maxLength) : fallback; }
function safeHref(value: unknown): string | null { if (typeof value !== 'string') return null; const href = value.trim(); if (href.startsWith('/') && !href.startsWith('//')) return href.slice(0, 500); try { const url = new URL(href); return ['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol) ? href.slice(0, 500) : null; } catch { return null; } }
function normalizeLinks(value: unknown, fallback: FooterLink[]): FooterLink[] { if (!Array.isArray(value)) return fallback.map((link) => ({ ...link })); return value.slice(0, 20).filter(isRecord).map((link, index) => ({ label: text(link.label, '', 80), href: safeHref(link.href) || '', enabled: link.enabled !== false, openInNewTab: link.openInNewTab === true, order: typeof link.order === 'number' ? link.order : index + 1 })).filter((link) => link.label && link.href); }

export function defaultFooterSettings(): FooterSettings { return JSON.parse(JSON.stringify(DEFAULT_FOOTER_SETTINGS)) as FooterSettings; }

export function normalizeFooterSettings(value: unknown): FooterSettings {
  const defaults = defaultFooterSettings(); if (!isRecord(value)) return defaults;
  const socialInput = isRecord(value.socialLinks) ? value.socialLinks : {};
  const socialLinks = {} as FooterSettings['socialLinks'];
  (Object.keys(defaults.socialLinks) as FooterSocialPlatform[]).forEach((platform, index) => { const social = isRecord(socialInput[platform]) ? socialInput[platform] : {}; const url = safeHref(social.url); socialLinks[platform] = { label: text(social.label, defaults.socialLinks[platform].label, 40), url: url && /^https?:\/\//i.test(url) ? url : '', enabled: social.enabled === true, openInNewTab: social.openInNewTab !== false, order: typeof social.order === 'number' ? social.order : index + 1 }; });
  const sections = Array.isArray(value.sections) ? value.sections.slice(0, 8).filter(isRecord).map((section, index) => ({ title: text(section.title, `Section ${index + 1}`, 60), links: normalizeLinks(section.links, []), enabled: section.enabled !== false, collapsibleOnMobile: section.collapsibleOnMobile !== false, order: typeof section.order === 'number' ? section.order : index + 1 })).filter((section) => section.title && section.links.length > 0) : defaults.sections;
  const contactItems = Array.isArray(value.contactItems) ? value.contactItems.slice(0, 20).filter(isRecord).map((item, index) => ({ id: text(item.id, `contact-${index + 1}`, 60), label: text(item.label, '', 60), value: text(item.value, '', 180), icon: text(item.icon, 'circle', 30), action: ['phone', 'whatsapp', 'email', 'map', 'link', 'text'].includes(String(item.action)) ? item.action as FooterContactItem['action'] : 'text', href: safeHref(item.href) || undefined, enabled: item.enabled !== false, order: typeof item.order === 'number' ? item.order : index + 1 })).filter((item) => item.label && item.value) : [];
  const highlights = Array.isArray(value.serviceHighlights) ? value.serviceHighlights.slice(0, 8).filter(isRecord).map((item, index) => ({ label: text(item.label, '', 80), icon: text(item.icon, 'star', 30), enabled: item.enabled !== false, order: typeof item.order === 'number' ? item.order : index + 1 })).filter((item) => item.label) : defaults.serviceHighlights;
  const newsletterInput = isRecord(value.newsletter) ? value.newsletter : {};
  const appearanceInput = isRecord(value.appearance) ? value.appearance : {};
  return {
    siteName: text(value.siteName, defaults.siteName, 80), logoUrl: safeHref(value.logoUrl) || defaults.logoUrl, tagline: text(value.tagline, defaults.tagline, 160), description: text(value.description, defaults.description, 600),
    phone: text(value.phone, '', 80), whatsapp: text(value.whatsapp, '', 80), email: text(value.email, '', 120), address: text(value.address, '', 240), contactItems,
    socialLinks, sections, legalLinks: normalizeLinks(value.legalLinks, defaults.legalLinks), serviceHighlights: highlights,
    newsletter: { enabled: newsletterInput.enabled !== false, title: text(newsletterInput.title, defaults.newsletter.title, 100), description: text(newsletterInput.description, defaults.newsletter.description, 240), placeholder: text(newsletterInput.placeholder, defaults.newsletter.placeholder, 100), buttonText: text(newsletterInput.buttonText, defaults.newsletter.buttonText, 40) },
    appearance: { backgroundColor: /^#[0-9A-F]{6}$/i.test(String(appearanceInput.backgroundColor)) ? String(appearanceInput.backgroundColor) : defaults.appearance.backgroundColor, accentColor: /^#[0-9A-F]{6}$/i.test(String(appearanceInput.accentColor)) ? String(appearanceInput.accentColor) : defaults.appearance.accentColor, textColor: /^#[0-9A-F]{6}$/i.test(String(appearanceInput.textColor)) ? String(appearanceInput.textColor) : defaults.appearance.textColor, showGoldAccent: appearanceInput.showGoldAccent !== false, contentWidth: appearanceInput.contentWidth === 'standard' ? 'standard' : 'wide', mobileCollapsible: appearanceInput.mobileCollapsible !== false },
    copyrightText: text(value.copyrightText, defaults.copyrightText, 160), trustStatement: text(value.trustStatement, defaults.trustStatement, 160), showMadeInIndia: value.showMadeInIndia !== false,
  };
}
