/**
 * Frequently asked questions. Every answer follows the business rules (medixa-backend docs/requirements) and the
 * owner's decisions; nothing promises what Phase 1 does not do. Also published as FAQPage structured data.
 */
export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqGroup {
  id: string;
  title: string;
  items: readonly FaqItem[];
}

export const faqGroups: readonly FaqGroup[] = [
  {
    id: 'general',
    title: 'About DOTMEDIXA',
    items: [
      {
        question: 'What is DOTMEDIXA?',
        answer:
          'A platform where hospitals and diagnostic centres post a fault on an imaging machine, and verified service engineers reply with their availability and their charge. You choose one engineer, and our coordinator introduces you on a call.',
      },
      {
        question: 'Does DOTMEDIXA repair machines?',
        answer:
          'No. We do not do the service work and we are not responsible for it. Independent engineers do the work; we verify them, introduce you, and keep the record of the job.',
      },
      {
        question: 'What does it cost?',
        answer:
          'Nothing at launch. Hospitals and diagnostic centres never pay to use DOTMEDIXA. You pay the engineer directly for the work, at the charge you agreed with them.',
      },
      {
        question: 'Where do you work?',
        answer:
          'We are starting in Pune and Mumbai and plan to grow across India. If you would like us in your city, write to support@dotmedixa.com.',
      },
      {
        question: 'Which machines do you cover?',
        answer:
          'Imaging equipment: CT, MRI, X-ray (DR and CR), C-arm, cath lab, mammography, ultrasound, DEXA and PET-CT.',
      },
    ],
  },
  {
    id: 'hospitals',
    title: 'For hospitals and diagnostic centres',
    items: [
      {
        question: 'Who can post a job?',
        answer:
          'Hospitals and diagnostic centres, through their staff (for example an in-house biomedical technician), and service engineers who need a helper or a specialist.',
      },
      {
        question: 'Will engineers see our name and phone number?',
        answer:
          'No. A posted job shows only the machine, the fault, the city and the urgency. Your organization’s name is shared only with the engineer you choose, after our coordinator introduces you. Nobody’s phone number is shown on the website.',
      },
      {
        question: 'How do we ask about the price?',
        answer:
          'In writing, on the job, before you choose anyone. It is free, unlimited and recorded, so there are no surprises later.',
      },
      {
        question: 'Does our organization need to be verified?',
        answer:
          'You can post jobs, receive responses and choose an engineer straight away. We verify your organization once, before our coordinator makes your first introduction.',
      },
      {
        question: 'What if the engineer we chose cannot do the job?',
        answer:
          'If the work does not go ahead after the introduction, the job is marked as not taken and opens again, so you can choose another response.',
      },
    ],
  },
  {
    id: 'engineers',
    title: 'For service engineers and technicians',
    items: [
      {
        question: 'Can I see jobs before I am verified?',
        answer:
          'Yes, you can create your profile and browse jobs that match you straight away. To respond with your availability and charge, and to be chosen, you need to be verified.',
      },
      {
        question: 'What do I need to get verified?',
        answer:
          'A government photo ID (masked Aadhaar or PAN), a recent photograph, and proof of your work: for engineers an engineering degree or diploma, experience letters and any OEM training certificates; for technicians an ITI or diploma certificate or an experience letter. Our team reviews every document.',
      },
      {
        question: 'Does it cost anything to respond?',
        answer:
          'No. Responding to jobs, asking questions on a job, browsing and keeping your profile are free. DOTMEDIXA is free for everyone at launch.',
      },
      {
        question: 'How do I get paid?',
        answer:
          'The hospital or centre pays you directly, at the charge you agreed. DOTMEDIXA never handles the money.',
      },
      {
        question: 'I work as an in-house technician. Can I take outside work?',
        answer:
          'Yes. One account can post jobs for your hospital and, separately, respond to outside jobs as a professional. The two are kept apart.',
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy and trust',
    items: [
      {
        question: 'Why are phone numbers hidden?',
        answer:
          'So every introduction goes through our coordinator. That protects both sides from unwanted calls and lets us keep an honest record of which jobs were picked up and by whom.',
      },
      {
        question: 'Are there public ratings?',
        answer:
          'No. Feedback after a job is private and read only by DOTMEDIXA staff. It helps us keep quality high without public scores.',
      },
      {
        question: 'How do I report a security problem?',
        answer: 'Write to security@dotmedixa.com. Please do not include passwords or one-time codes in your message.',
      },
    ],
  },
];

/** All questions in one list, for structured data. */
export const allFaqItems: readonly FaqItem[] = faqGroups.flatMap((group) => group.items);
