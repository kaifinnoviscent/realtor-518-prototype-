import { PageHelp } from '../PageHelp';

export type AdminSection =
  | 'overview'
  | 'leads'
  | 'showings'
  | 'buyers'
  | 'cms'
  | 'listings'
  | 'mls'
  | 'analytics'
  | 'settings';

const HELP: Record<AdminSection, { text: string; actions: string[] }> = {
  overview: {
    text: 'This is the staff side of the website. At launch only your team will be able to open it; in this demo no sign-in is required. It is also called a CRM (Customer Relationship Management): one list of everyone who contacted you and what happened next.',
    actions: [
      'Check how many people are waiting for a reply',
      'Click any number box to open the matching list',
    ],
  },
  leads: {
    text: 'A “lead” is a person who contacted you through the website. Each message or visit request becomes one row here, so nobody gets forgotten.',
    actions: [
      'Press “Open” to read the message and contact details',
      'Change the status as you follow up, and choose which agent handles it',
      'Add private notes (the visitor never sees them)',
      'Filter the list, or download it for Excel with “Export CSV”',
    ],
  },
  showings: {
    text: 'A “showing” is a property visit. This is the same list as Leads, narrowed to people who asked to see a property, with the date they would like.',
    actions: [
      'Open a request to see the preferred date and time',
      'After confirming with the visitor, change the status to “Showing Scheduled”',
    ],
  },
  buyers: {
    text: 'People who created an account on the website to save homes and searches. This is not the same as a lead: someone can have an account without ever contacting you.',
    actions: [
      'Press “Inspect” to see what a buyer saved and asked about',
      '“Pause” stops that account from signing in; “Activate” restores it',
    ],
  },
  cms: {
    text: 'Change the words on your website yourself, without a developer. This is often called a CMS (Content Management System).',
    actions: [
      'Homepage: headline, intro text and which properties are featured',
      'Page text: About, Resources, Market Insights and Contact',
      'Articles: write, edit, publish or hide blog posts',
    ],
  },
  listings: {
    text: 'Every property shown on the website. At launch these arrive from your MLS provider; here they are samples you can edit to see the site update.',
    actions: [
      'Press “Edit” to change status, price or open house time',
      '“Feature” puts a property on the homepage',
    ],
  },
  mls: {
    text: 'MLS (Multiple Listing Service) is the shared database where agents publish homes for sale. At launch this screen shows whether your property listings are updating automatically. No real feed is connected yet.',
    actions: [
      'Press the buttons to see how a successful or failed update would be recorded',
      'The log table lists each update attempt, newest first',
    ],
  },
  analytics: {
    text: 'Analytics tells you what visitors do on the website: which pages and properties get attention and how many people get in touch.',
    actions: ['Browse the public site, then come back to see the counts change'],
  },
  settings: {
    text: 'Basic business details used across the website.',
    actions: [
      'Change the contact details shown to visitors',
      'Choose which agent receives messages that are not about a specific property or agent',
    ],
  },
};

export function SectionHelp({ section }: { section: AdminSection }) {
  const help = HELP[section];
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <PageHelp key={section} id={`admin-${section}`} actions={help.actions}>
        {help.text}
      </PageHelp>
    </div>
  );
}
