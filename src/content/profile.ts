// Facts from Minh's résumé (Dec 2026). Do not add anything that isn't there without asking.
// `hues` only drive placeholder artwork in the design concepts.

export const profile = {
	name: 'Minh Do',
	school: 'McCombs School of Business, The University of Texas at Austin',
	degree: 'BBA, Management Information Systems',
	gradYear: '2028',
	city: 'Austin, Texas',
	email: 'minhdo@utexas.edu',
	linkedin: 'https://www.linkedin.com/in/minhdo29',
};

export type Entry = { name: string; role: string; years: string; note: string; kind: 'venture' | 'finance' | 'consulting' | 'service' | 'creative'; hues: string };

export const work: Entry[] = [
	{ name: 'Back To You', role: 'Founder & COO', years: '2024–25', note: 'Apparel venture donating 20% of profits', kind: 'venture', hues: '12,40' },
	{ name: 'Fortune Marketing', role: 'Founder', years: '2023–25', note: 'SEO, branding & analytics for local businesses', kind: 'venture', hues: '45,10' },
	{ name: 'Alpha Consulting Group', role: 'Associate Consultant', years: '2025–', note: 'CRM & donor-tracking systems for a client', kind: 'consulting', hues: '215,180' },
	{ name: 'Iota Capital Management', role: 'Senior Analyst', years: '2025–', note: 'Co-manages a student-run investment fund', kind: 'finance', hues: '230,260' },
	{ name: 'University Securities Investment Team', role: 'TMT Team', years: '2026–', note: 'Equity research across TMT', kind: 'finance', hues: '200,240' },
	{ name: 'Open Eyes Beyond Borders', role: 'Project Manager', years: '2017–25', note: 'Service trips to Vietnam & Texas charity events', kind: 'service', hues: '150,30' },
];

export const creative: Entry[] = [
	{ name: 'MDO Studios', role: 'Passion project', years: '2026–', note: 'This site: curated art and ideas', kind: 'creative', hues: '0,330' },
	{ name: 'Photography', role: '[TODO: series titles]', years: '—', note: 'Placeholder until photos arrive', kind: 'creative', hues: '30,60' },
	{ name: 'Creative design', role: '[TODO: pieces]', years: '—', note: 'Placeholder until work arrives', kind: 'creative', hues: '280,320' },
];
