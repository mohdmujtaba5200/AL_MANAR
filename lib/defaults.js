import { slugify } from './util';

// Used until the client saves his own values in Admin > Site.
export const DEFAULT_SITE = {
  name: 'MANĀR',
  arabic: 'مَنار',
  tagline: 'Law, history, society and public life.',
  about: 'Critical essays on law, history and society, written from South Asia and in conversation with the world.',
  email: '',
  footer: '',
  social: { x: '', instagram: '', youtube: '', whatsapp: '' },
};

export const DEFAULT_MENU = ['Law & Courts', 'Society', 'Ideas', 'Histories'].map((label) => ({ label, slug: slugify(label), hidden: false, children: [] }));

export const DEFAULT_PAGES = {
  about: { title: 'About', body: 'MANĀR publishes essays and analysis on law, history, society and public life.\n\nEdit this text in Admin > Site.' },
  contact: { title: 'Contact', body: 'We would like to hear from you. Write to us using the email address shown below.' },
  support: { title: 'Support our work', body: 'Independent publishing depends on readers. Tell readers here how they can support MANĀR.' },
};

export function mergeSettings(s = {}) {
  return {
    site: { ...DEFAULT_SITE, ...s.site, social: { ...DEFAULT_SITE.social, ...s.site?.social } },
    menu: Array.isArray(s.menu) && s.menu.length ? s.menu : DEFAULT_MENU,
    pages: { ...DEFAULT_PAGES, ...s.pages },
  };
}
