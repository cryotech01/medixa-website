const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

/** An amount as people in India read it: ₹1,25,000. The API counts in paise. */
export const formatMoney = (paise: number) => rupees.format(paise / 100).replace(/\.00$/, '');

/** What someone typed as an amount in rupees, in paise: "1,250.50" is 125050. Undefined when it is not an amount. */
export function paiseOf(text: string): number | undefined {
  const amount = text.replace(/[₹,\s]/g, '');
  return /^\d+(\.\d{1,2})?$/.test(amount) ? Math.round(Number(amount) * 100) : undefined;
}
