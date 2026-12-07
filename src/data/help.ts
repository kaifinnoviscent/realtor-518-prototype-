import type { LeadStatus, PropertyStatus } from '../types/domain';

/** Plain-language explanations shared by tooltips, help panels and the demo guide. */

export const LEAD_STATUS_HELP: Record<LeadStatus, string> = {
  New: 'Nobody has replied to this person yet.',
  Contacted: 'An agent has called or emailed them.',
  'Showing Scheduled': 'A property visit is booked.',
  Qualified: 'A serious buyer or seller who is ready to move forward.',
  Archived: 'Finished or no longer active. Kept for records.',
};

export const PROPERTY_STATUS_HELP: Record<PropertyStatus, string> = {
  Active: 'For sale and available.',
  'New Listing': 'For sale and recently added.',
  'Open House': 'For sale, with a scheduled time when anyone can visit.',
  'Under Contract': 'The seller accepted an offer, but the sale is not finished yet.',
};

export const GLOSSARY: { term: string; meaning: string }[] = [
  {
    term: 'Listing',
    meaning: 'One property that is for sale, with its photos, price and details.',
  },
  {
    term: 'MLS (Multiple Listing Service)',
    meaning:
      'The shared database where local real estate agents publish homes for sale. A website can show those listings only with the MLS provider’s approval.',
  },
  {
    term: 'Enquiry',
    meaning: 'A message a visitor sends through the website to ask a question.',
  },
  {
    term: 'Showing',
    meaning: 'A visit to a property with an agent.',
  },
  {
    term: 'Lead',
    meaning: 'A person who contacted you and could become a client. Every enquiry or showing request creates one.',
  },
  {
    term: 'CRM (Customer Relationship Management)',
    meaning:
      'Your staff’s organised list of leads: who contacted you, who is handling them, what stage they are at and what was said.',
  },
  {
    term: 'CMS (Content Management System)',
    meaning: 'The screen where staff change website text and articles without a developer.',
  },
  {
    term: 'CSV export',
    meaning: 'A download of a table that opens in Excel or Google Sheets.',
  },
  {
    term: 'SEO (Search Engine Optimisation)',
    meaning: 'Page titles, descriptions and structure that help search engines like Google understand the site.',
  },
  {
    term: 'Analytics',
    meaning: 'Counts of what visitors do, such as which pages and properties they open most.',
  },
];
