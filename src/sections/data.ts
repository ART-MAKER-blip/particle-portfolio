/** PLACEHOLDER projects — fictional clients. Swap for your own. */
export interface Project {
  client: string;
  year: number;
  color: string;
  image: string;
  url: string;
}

const base = import.meta.env.BASE_URL;

export const projects: Project[] = [
  { client: 'Northwind Studio', year: 2026, color: '#c9b8ff', image: `${base}works/work-1.svg`, url: '#' },
  { client: 'Halcyon Labs', year: 2025, color: '#ffb4a2', image: `${base}works/work-2.svg`, url: '#' },
  { client: 'Orbit & Co.', year: 2025, color: '#9ad1c4', image: `${base}works/work-3.svg`, url: '#' },
  { client: 'Pale Fire Records', year: 2024, color: '#f4d35e', image: `${base}works/work-4.svg`, url: '#' },
  { client: 'Meridian Atelier', year: 2023, color: '#8fb8ff', image: `${base}works/work-5.svg`, url: '#' },
];
