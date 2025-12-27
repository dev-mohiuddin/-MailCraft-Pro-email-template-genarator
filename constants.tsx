
import { TemplateCategory, Rule } from './types';

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  {
    id: 'transactional',
    name: 'Transactional / E-Sign',
    description: 'Document signing, receipts, and order updates.',
    icon: 'fa-file-signature'
  },
  {
    id: 'welcome',
    name: 'Welcome Email',
    description: 'First impression for new subscribers.',
    icon: 'fa-hand-sparkles'
  },
  {
    id: 'promotional',
    name: 'Promotional',
    description: 'Announce sales, discounts, or new products.',
    icon: 'fa-tags'
  },
  {
    id: 'newsletter',
    name: 'Newsletter',
    description: 'Share updates, stories, and curated content.',
    icon: 'fa-newspaper'
  },
  {
    id: 're-engagement',
    name: 'Re-engagement',
    description: 'Win back inactive subscribers.',
    icon: 'fa-user-clock'
  }
];

export const EMAIL_RULES: Rule[] = [
  {
    title: 'Mobile First Design',
    bnTitle: 'মোবাইল ফার্স্ট ডিজাইন',
    description: 'Over 50% of emails are opened on mobile. Use single column layouts and large buttons.',
    bnDescription: '৫০% এর বেশি ইমেইল মোবাইলে খোলা হয়। তাই এক কলামের লেআউট এবং বড় বাটন ব্যবহার করুন।',
    icon: 'fa-mobile-screen-button'
  },
  {
    title: 'Compelling Subject Line',
    bnTitle: 'আকর্ষণীয় সাবজেক্ট লাইন',
    description: 'Keep it under 50 characters. Create curiosity or urgency without being spammy.',
    bnDescription: 'সাবজেক্ট ৫০ অক্ষরের মধ্যে রাখার চেষ্টা করুন। কৌতূহল বা জরুরি ভাব তৈরি করুন।',
    icon: 'fa-envelope-open-text'
  },
  {
    title: 'Clear Call to Action (CTA)',
    bnTitle: 'পরিষ্কার কল টু অ্যাকশন',
    description: 'Focus on one primary action. Make the button stand out visually.',
    bnDescription: 'একটি প্রধান কাজের ওপর ফোকাস করুন। বাটনটি যেন সহজেই চোখে পড়ে।',
    icon: 'fa-arrow-pointer'
  },
  {
    title: 'Visual Hierarchy',
    bnTitle: 'ভিজ্যুয়াল হায়ারার্কি',
    description: 'Use headings, bullet points, and images to guide the reader through the email.',
    bnDescription: 'হেডিং, বুলেট পয়েন্ট এবং ছবি ব্যবহার করে রিডারকে মূল তথ্যের দিকে নিয়ে যান।',
    icon: 'fa-layer-group'
  },
  {
    title: 'Personalization',
    bnTitle: 'পারসোনালাইজেশন',
    description: 'Use the subscriber\'s name and segments content based on their interests.',
    bnDescription: 'সাবস্ক্রাইবারের নাম ব্যবহার করুন এবং তাদের পছন্দ অনুযায়ী কন্টেন্ট দিন।',
    icon: 'fa-user-check'
  },
  {
    title: 'Legal Compliance',
    bnTitle: 'আইনি বাধ্যবাধকতা',
    description: 'Always include a clear "Unsubscribe" link and your physical address (CAN-SPAM act).',
    bnDescription: 'সবসময় আনসাবস্ক্রাইব লিংক এবং আপনার অফিসের ঠিকানা যোগ করুন।',
    icon: 'fa-gavel'
  }
];
