// Version 3 of the site copy. Saved content from an older version is upgraded on the way OUT (GET /api/data),
// so the website and the admin both see the new text. Nothing in storage changes until you press Save in the admin.
// Your thumbnails, Selected work, images, links, email, colors and About text are never touched here.
export const CV = 3;

const HERO = {
  tag: 'Shehroz Khan · YouTube Thumbnail Designer',
  t: 'YouTube Thumbnails Designed to Get Clicked.',
  s: 'I design custom YouTube thumbnails for creators and agencies, combining compelling visual concepts, detailed Photoshop work, and strategic design tailored to your channel.',
  avail: 'Currently accepting new projects',
  b1: 'Let’s Work Together',
  b2: 'View My Work',
};
export const STATS = [
  { v: '6+', l: 'Years of thumbnail design experience', n: '' },
  { v: '100+', l: 'Clients worked with globally', n: '' },
];
export const NAV_LINKS = [{ l: 'Home', u: '#top' }, { l: 'Work', u: '#work' }, { l: 'Process', u: '#how' }, { l: 'About', u: '#about' }, { l: 'FAQs', u: '#faq' }];
export const SERVICES = {
  on: true,
  t: 'Ways to Work Together',
  s: 'YouTube thumbnail design services for single videos, growing channels and agency teams.',
  items: [
    { t: 'Custom YouTube Thumbnail Design', d: 'Custom YouTube thumbnails built around one video: a clear visual concept, careful Photoshop detail and readable composition at every size.' },
    { t: 'Long-Term Thumbnail Design Support', d: 'Ongoing professional thumbnail design for channels that publish regularly, with consistent branding, reliable communication and less re-explaining each time.' },
    { t: 'YouTube Agency Collaboration', d: 'A dependable thumbnail designer for your team or YouTube thumbnail design agency, working to your briefs, client guidelines and production schedule.' },
  ],
};
export const HOW = {
  on: true, v: 2, tag: 'Process', t: 'From Brief to Final Delivery', s: 'Four clear steps, so you always know what happens next.',
  items: [
    { icon: 'list', t: 'Share Your Brief', d: 'Send your video idea, title, reference images, and deadline.' },
    { icon: 'chat', t: 'Concept Development', d: 'Develop a compelling visual direction tailored to your video and audience.' },
    { icon: 'check-circle', t: 'Design & Review', d: 'Receive your custom thumbnail and provide feedback.' },
    { icon: 'check', t: 'Final Delivery', d: 'Receive the finalized thumbnail and any agreed variations.' },
  ],
};
export const FAQ = {
  on: true, tag: 'FAQs', t: 'Questions, Answered',
  items: [
    { q: 'What do you need to design a thumbnail?', a: 'Your video title or idea, a short summary or script, and your deadline. Reference images, photos, logos and brand colours help a lot if you have them.' },
    { q: 'How long does delivery take?', a: 'Most thumbnails are delivered within 48 hours. If your deadline is tighter, mention it in your enquiry and I’ll confirm whether it’s possible before we start.' },
    { q: 'Do you offer revisions?', a: 'Yes. Review the design, tell me what isn’t working and I’ll refine it. We agree the scope of the project up front, so you know what is included.' },
    { q: 'Can you make variations for A/B testing?', a: 'Yes. I can prepare alternative concepts or versions to test against each other on YouTube. Tell me how many you need so they’re included in your quote.' },
    { q: 'Do you take on ongoing work?', a: 'Yes. For regular uploads we can set up long-term thumbnail support, so your channel keeps a consistent look and each brief gets quicker.' },
    { q: 'Do you work with agencies?', a: 'Yes. I can work to your briefs, client brand guidelines and schedule. Share your expected volume and workflow and we’ll see how I fit in.' },
    { q: 'Do you use Photoshop or AI tools?', a: 'Detailed Photoshop work is at the centre of my process. If your channel has rules about AI-assisted imagery, include them in your brief so we agree the approach before I start.' },
    { q: 'How is pricing calculated?', a: 'Each quote depends on the complexity, number of thumbnails or variations, and timeline. Send your project details and I’ll reply with a quote. No fixed packages.' },
  ],
};
export const CONTACT = {
  on: true,
  t: 'Let’s Create Something Worth Clicking.',
  d: 'Have a video coming up or looking for a reliable thumbnail designer for your channel? Tell me about your project, and let’s discuss how we can work together.',
};
export const COMPARE_HEAD = { t: 'From Concept to Final Thumbnail', s: '' };
export const TAB_TITLE = 'Shehroz Khan | Professional YouTube Thumbnail Designer';

// Numbers that shipped as template examples. They are removed only when they are still exactly as shipped.
const TEMPLATE_STRIP = ['6|Years active', '800+|Creators served', '12%|Avg CTR', '48H|Delivery'];
const copy = (o) => JSON.parse(JSON.stringify(o));

export function upgrade(data) {
  if (!data || typeof data !== 'object') return data;
  const s = data.site;
  if (!s || !Object.keys(s).length || s.cv >= CV) return data;
  const site = { ...s, cv: CV };

  const oldNav = s.nav || {};
  const slot = oldNav.slots || {};
  const footer = s.footer || {};
  const ownSlot = slot.on && slot.t && slot.t !== '3 slots left this month' ? slot.t : '';
  site.hero = { ...HERO, avail: ownSlot || footer.st || HERO.avail };

  // Keep only the client count you had (if any) next to the experience line. "Clicks generated" and
  // "satisfied clients" claims are left out because they cannot be backed up.
  const clients = (s.stats || []).find((x) => x && /client|creator/i.test(x.l || '') && !/satisf/i.test(x.l || ''));
  site.stats = clients ? [copy(STATS[0]), { v: clients.v, l: clients.l, n: '' }] : [copy(STATS[0])];

  site.nav = { ...oldNav, on: oldNav.on !== false, links: copy(NAV_LINKS), cta: { l: 'Let’s Work', u: '#contact' }, slots: { on: false, t: slot.t || '' } };

  const isTemplate = (c) => TEMPLATE_STRIP.includes((c.v || '') + '|' + (c.t || ''));
  const strips = Array.isArray(s.strips) ? s.strips : Array.isArray(s.strip) ? [{ t: '', s: '', items: s.strip }] : [];
  site.strips = strips.map((z) => ({ ...z, items: (z.items || []).filter((c) => !isTemplate(c)) })).filter((z) => z.items.length || z.t || z.s);
  delete site.strip;

  site.services = copy(SERVICES);
  site.how = { ...copy(HOW), on: s.how ? s.how.on !== false : true };
  site.faq = copy(FAQ);
  site.contact = copy(CONTACT);
  site.testimonials = { on: true, t: 'What Clients Say', items: [] };
  const sec = s.sections || {};
  site.sections = { slides: sec.slides || { t: '', s: '' }, compare: sec.compare && sec.compare.t ? sec.compare : copy(COMPARE_HEAD), work: sec.work || { t: 'Selected work', s: 'A few of my favourites.' } };
  site.tabTitle = TAB_TITLE;
  // The old step-card colors would make the new cards unreadable, so they return to the defaults.
  if (s.theme && s.theme.colors) {
    const colors = { ...s.theme.colors };
    ['stepBg', 'stepBgOff', 'stepD', 'stepT', 'stepIcon'].forEach((k) => delete colors[k]);
    site.theme = { ...s.theme, colors };
  }
  return { ...data, site };
}
