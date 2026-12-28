const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

/** An amount as people in India read it: ₹1,25,000. The API counts in paise. */
export const formatMoney = (paise: number) => rupees.format(paise / 100).replace(/\.00$/, '');
