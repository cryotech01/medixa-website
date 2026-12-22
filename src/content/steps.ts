/**
 * The job flow in six steps (business requirements BR-30 to BR-36, BR-38, BR-39, BR-43 to BR-45).
 * `detail` is used on /how-it-works; the home page shows title and summary only.
 */
export interface Step {
  title: string;
  summary: string;
  detail: readonly string[];
}

export const jobSteps: readonly Step[] = [
  {
    title: 'Post the fault',
    summary:
      'A hospital, diagnostic centre or engineer posts a job: the machine, the fault, the city and how urgent it is.',
    detail: [
      'Choose the job type (breakdown repair, preventive maintenance, specialist or helper) and the machine from your equipment register, or describe it.',
      'Add photos of the fault if they help. Do not include phone numbers or email addresses: they are refused, so every introduction goes through us.',
    ],
  },
  {
    title: 'Matching engineers are alerted',
    summary:
      'Engineers who handle that kind of job see it on the platform. They see the machine, fault, city and urgency, never your name or number.',
    detail: [
      'Alerts arrive inside the platform, with a daily email summary at 9 am. Nothing is sent on WhatsApp.',
      'Your organization stays anonymous until you choose an engineer and we introduce you.',
    ],
  },
  {
    title: 'Engineers reply with availability and charge',
    summary: 'Verified engineers respond with when they can come and what they will charge. Responding is free.',
    detail: [
      'Only engineers whose documents we have verified can respond or be chosen.',
      'Questions about the price or the work are asked and answered in writing on the job, before anyone is chosen, so there is a record.',
    ],
  },
  {
    title: 'You choose one engineer',
    summary: 'Compare the responses: profile, experience and quoted charge. Pick the one that fits.',
    detail: [
      'You see each responder’s profile and quote, but no phone numbers.',
      'Feedback stays private: there are no public star ratings.',
    ],
  },
  {
    title: 'We introduce you on one call',
    summary: 'Our coordinator calls both of you, confirms who is who, introduces you and leaves the call.',
    detail: [
      'The coordinator never quotes, negotiates or comments on the fault. You agree the work directly with the engineer.',
      'If the work does not go ahead, the engineer marks the job as not taken within 48 hours and you can choose someone else.',
    ],
  },
  {
    title: 'The work is done and recorded',
    summary: 'You pay the engineer directly. Close the job to record whether the fault was resolved.',
    detail: [
      'The engineer records whether a spare part was needed. Your machine’s service history keeps every job.',
      'We never handle the money between you, and we do not do the work ourselves.',
    ],
  },
];
