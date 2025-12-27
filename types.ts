
export interface TemplateCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Rule {
  title: string;
  description: string;
  bnTitle: string;
  bnDescription: string;
  icon: string;
}

export type PreviewMode = 'desktop' | 'mobile' | 'code';

export interface EmailConfig {
  category: string;
  heading: string;
  body: string;
  ctaText: string;
  ctaLink: string;
  primaryColor: string;
  fontFamily: string;
  logoUrl: string;
  bannerUrl: string;
  bannerWidth: string;
  bannerHeight: string;
  footerText: string;
}

export const SAFE_FONTS = [
  "Arial, sans-serif",
  "'Courier New', Courier, monospace",
  "Georgia, serif",
  "'Lucida Sans Unicode', 'Lucida Grande', sans-serif",
  "Inter, sans-serif",
  "'Times New Roman', Times, serif",
  "'Trebuchet MS', Helvetica, sans-serif",
  "Verdana, Geneva, sans-serif"
];

export const EMAIL_CATEGORIES = [
  { id: 'general', name: 'General Business' },
  { id: 'ecommerce', name: 'E-commerce / Sale' },
  { id: 'newsletter', name: 'Monthly Newsletter' },
  { id: 'welcome', name: 'Welcome Message' },
  { id: 'transactional', name: 'Transactional / Invoice' },
  { id: 'event', name: 'Event Invitation' }
];
