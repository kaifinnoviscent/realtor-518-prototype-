/**
 * Buyer and seller guidance in plain language. General information only; the brokerage and its
 * attorney should review the wording before launch.
 */

export type GuideAudience = 'buyer' | 'seller';

export interface GuideStep {
  title: string;
  what: string;
  yourPart: string;
  link?: { to: string; label: string };
}

export interface Guide {
  stepsHeading: string;
  steps: GuideStep[];
  checklist: { id: string; label: string }[];
  questions: { q: string; a: string }[];
}

export const GUIDES: Record<GuideAudience, Guide> = {
  buyer: {
    stepsHeading: 'Buying a home in 6 steps',
    steps: [
      {
        title: 'Work out your budget',
        what: 'Decide what you can comfortably pay each month, then ask a lender for a pre-approval letter showing how much they are willing to lend.',
        yourPart: 'Gather proof of income, bank statements and ID. Use the payment estimator below for a first idea.',
        link: { to: '/resources?tab=buyer#calculator', label: 'Estimate a monthly payment' },
      },
      {
        title: 'Choose an agent',
        what: 'An agent finds homes, arranges visits and negotiates for you. You will usually sign a written agreement describing the service and the fee before touring.',
        yourPart: 'Talk to one or two agents and ask how they are paid.',
        link: { to: '/advisors', label: 'Meet the agents' },
      },
      {
        title: 'Search and visit homes',
        what: 'Filter listings by place, price and size, save the ones you like, and request visits.',
        yourPart: 'Write down your must-haves so you can compare homes fairly.',
        link: { to: '/properties', label: 'Search properties' },
      },
      {
        title: 'Make an offer',
        what: 'Your agent helps you choose a price and conditions. The seller can accept, refuse or send a counter-offer.',
        yourPart: 'Decide your highest price before you start negotiating.',
      },
      {
        title: 'Inspection, attorney and loan',
        what: 'In upstate New York a real estate attorney normally reviews the contract. An inspector checks the condition of the home and the lender orders an appraisal.',
        yourPart: 'Book the inspector quickly and avoid new loans or large purchases until closing.',
      },
      {
        title: 'Closing',
        what: 'Documents are signed, money is transferred and you receive the keys.',
        yourPart: 'Do a final walk-through and confirm payment instructions by phone with your attorney. Wire fraud targets home buyers.',
      },
    ],
    checklist: [
      { id: 'budget', label: 'I know the monthly payment I can afford' },
      { id: 'savings', label: 'I have money set aside for down payment and closing costs' },
      { id: 'preapproval', label: 'I have a pre-approval letter from a lender' },
      { id: 'musthaves', label: 'I have written down my must-haves and nice-to-haves' },
      { id: 'agent', label: 'I have chosen an agent' },
      { id: 'attorney', label: 'I have a real estate attorney in mind' },
      { id: 'inspector', label: 'I have a home inspector in mind' },
    ],
    questions: [
      {
        q: 'What is a pre-approval?',
        a: 'A letter from a lender saying how much they expect to lend you, based on a check of your finances. Sellers take offers with one more seriously. It is not a final loan approval.',
      },
      {
        q: 'What is a down payment?',
        a: 'The part of the price you pay yourself. The mortgage covers the rest.',
      },
      {
        q: 'What are closing costs?',
        a: 'Fees paid when the sale is completed, such as attorney, lender, title and recording charges. Ask your lender for a written estimate.',
      },
      {
        q: 'What is a contingency?',
        a: 'A condition that must be met for the sale to go ahead, for example a satisfactory inspection or loan approval.',
      },
      {
        q: 'What is an appraisal?',
        a: 'An independent opinion of the home’s value, ordered by the lender before it agrees to the loan.',
      },
    ],
  },
  seller: {
    stepsHeading: 'Selling a home in 6 steps',
    steps: [
      {
        title: 'Talk to an agent',
        what: 'The agent visits, listens to your timing and explains the service and fee in a written listing agreement. Fees are negotiable.',
        yourPart: 'Collect your deed, tax bills and records of repairs and upgrades.',
        link: { to: '/contact', label: 'Request a visit' },
      },
      {
        title: 'Agree on a price',
        what: 'The agent compares recent sales of similar homes nearby and suggests an asking price.',
        yourPart: 'Ask to see the comparable sales behind the number.',
        link: { to: '/resources?tab=seller#calculator', label: 'Estimate what you would keep' },
      },
      {
        title: 'Prepare the home',
        what: 'Small repairs, cleaning and clearing clutter make photos and visits much stronger. Most New York sellers of 1–4 family homes must also complete a Property Condition Disclosure Statement.',
        yourPart: 'Fix obvious problems and answer the disclosure form with your attorney’s advice.',
      },
      {
        title: 'List and show',
        what: 'Your home is photographed, published and shown to buyers, privately or at an open house.',
        yourPart: 'Keep it tidy, secure valuables and be flexible with visit times.',
      },
      {
        title: 'Review offers',
        what: 'Compare more than the price: how the buyer pays, the conditions attached and the closing date.',
        yourPart: 'Accept, refuse or counter with your agent’s advice.',
      },
      {
        title: 'Contract and closing',
        what: 'Attorneys finalise the contract, the buyer completes inspection and loan, then ownership transfers and you are paid.',
        yourPart: 'Complete agreed repairs, move out and hand over keys.',
      },
    ],
    checklist: [
      { id: 'documents', label: 'I have found my deed, tax bills and repair records' },
      { id: 'payoff', label: 'I know how much is left on my mortgage' },
      { id: 'repairs', label: 'I have listed repairs to do before photos' },
      { id: 'declutter', label: 'I have cleared and cleaned the main rooms' },
      { id: 'disclosure', label: 'I have asked about the property condition disclosure' },
      { id: 'attorney', label: 'I have a real estate attorney in mind' },
      { id: 'moving', label: 'I have a plan for where and when I will move' },
    ],
    questions: [
      {
        q: 'What is a listing agreement?',
        a: 'The written contract with your agent: how long they represent you, what they will do and what they are paid.',
      },
      {
        q: 'What are comparable sales?',
        a: 'Recently sold homes similar to yours in size, condition and location. They are the main guide to price.',
      },
      {
        q: 'What is a mortgage payoff?',
        a: 'The amount needed to clear your existing loan. It is paid out of the sale money at closing.',
      },
      {
        q: 'What does “under contract” mean?',
        a: 'You accepted an offer and signed a contract, but the sale is not complete until closing.',
      },
      {
        q: 'Can I follow my sale on this website?',
        a: 'Not in this release. Sellers get updates directly from their agent; there is no seller login.',
      },
    ],
  },
};
