'use client';

import React, { useState } from 'react';
import { PublicationItem } from '@/components/PublicationItem';

// Hard-coded until publications move into Payload. Newest first within each
// year; the year filter buttons are derived from this list.
type Publication = {
  kind: 'journal' | 'conference';
  title: string;
  authors: string[];
  venue: string;
  year: number;
  month?: string;
  volume?: string;
  number?: string;
  pages?: string;
  articleNumber?: string;
};

const publications: Publication[] = [
  // 2026
  {
    kind: 'conference',
    title: 'A Simple and New Multi-Mode Pattern Reconfigurable Antenna with a Cavity-Backed Structure',
    authors: ['M. Rafaei-Booket', 'M. S. Ellis', 'G. A. Prah', 'M. Azizpanah'],
    venue: '34th International Conference on Electrical Engineering (ICEE)',
    year: 2026,
    pages: '708-712',
  },
  {
    kind: 'journal',
    title:
      'Graphene-Based Reconfigurable THz Metasurface with Independent Control in Both Orthogonal Polarizations',
    authors: ['Eric Amoateng', 'M. S. Ellis', 'Kingsford Sarkodie Obeng Kwakye', 'Alexandros Pitilakis'],
    venue: 'MDPI Micromachines',
    year: 2026,
    month: 'Nov.',
  },
  {
    kind: 'journal',
    title:
      'A Miniaturized Shorted Radiator-Ground Monopole Antenna with High Gain End-Fire Radiation Pattern',
    authors: [
      'M. S. Ellis',
      'D. Amoako',
      'E. Atiigah',
      'D. Dompreh',
      'C. Agyekum',
      'G. A. Prah II',
      'K. O. Gyasi',
      'K. S. O. Kwakye',
      'A. R. Ahmed',
      'J. J. Kponyo',
    ],
    venue: 'IEICE Comm. Express',
    year: 2026,
    volume: '15',
    number: '1',
    pages: '17-20',
  },
  {
    kind: 'journal',
    title:
      'Analysis and Design of a Hybrid Graphene/Vanadium-Dioxide Terahertz Metasurface with Independently Reconfigurable Reflection Phase and Magnitude',
    authors: ['Eric Amoateng', 'M. S. Ellis', 'Kingsford Sarkodie Obeng Kwakye', 'Alexandros Pitilakis'],
    venue: 'MDPI Photonics',
    year: 2026,
  },
  // 2025
  {
    kind: 'journal',
    title:
      'End-Fire Radiation Characteristics and High Gain Performance of a Miniaturized Printed Monopole Antenna Based on Theory of Characteristic Modes',
    authors: [
      'M. S. Ellis',
      'C. Agyekum',
      'G. A. Prah II',
      'D. Dompreh',
      'E. Atiigah',
      'D. Amoako',
      'K. O. Gyasi',
      'K. S. O. Kwakye',
      'A. R. Ahmed',
      'J. J. Kponyo',
    ],
    venue: 'IEICE Electronic Express',
    year: 2025,
    volume: '22',
    articleNumber: '20250355',
  },
  {
    kind: 'journal',
    title: 'Analysis and Design of a Six-Port Network Based on a Modified Schiffman Phase Shifter',
    authors: ['R. Gyaang', 'A. R. Ahmed', 'M. S. Ellis', 'K. O. Gyasi', 'K. S. O. Kwakye', 'D. N. A. Gookyi'],
    venue: 'African Journal of Applied Research',
    year: 2025,
    volume: '11',
    number: '1',
    pages: '622-640',
  },
  {
    kind: 'journal',
    title: 'Cat Swarm Optimization with Lévy Flight for Link Load Balancing in SDN',
    authors: [
      'Kwaku Kwarteng',
      'Kwame O. Gyasi',
      'Justice O. Agyemang',
      'Kwame Agyekum',
      'Kingsford Kwakye',
      'M. S. Ellis',
      'Emmanuel A. Ampomah',
      'Kusi A. Bonsu',
    ],
    venue: 'Journal of Telecommunications and Information Technology',
    year: 2025,
    volume: '1',
    pages: '10-20',
  },
  // 2024
  {
    kind: 'journal',
    title:
      'Characteristic Modal Analysis in Miniaturization and Bandwidth-Enhancement of Monopole Antenna for WLAN/WiMAX/LTE Applications',
    authors: ['M. S. Ellis', 'A.-R. Ahmed', 'J. J. Kponyo', 'I. Acquah', 'N. Rasool'],
    venue: 'Microw. Opt. Technol. Lett.',
    year: 2024,
    pages: '1-8',
  },
  // 2023
  {
    kind: 'journal',
    title:
      'Compact Wideband Printed Antenna with Circularly Polarized Tilted Beam Radiation Using a Quasi-Radiator',
    authors: ['M. S. Ellis', 'J. Nourinia', 'Ch. Ghobadi', 'K. Hosseini', 'F. Alizadeh', 'B. Mohammadi'],
    venue: 'AEU Int. Journal of Electronics and Communication',
    year: 2023,
    pages: '1-12',
  },
  {
    kind: 'journal',
    title:
      'Circularly Polarized Printed Edge-Placed Printed Monopole Antenna Using Theory of Characteristic Modes',
    authors: ['M. S. Ellis', 'N. A. Owusu-Achiaw', 'S. A. Osei', 'D. Nakojah'],
    venue: 'Microw. Opt. Technol. Lett.',
    year: 2023,
    pages: '1-9',
  },
  {
    kind: 'journal',
    title: 'Characteristic Mode Analysis of a Compact Circularly Polarized Rotated Square Slot Antenna',
    authors: [
      'K. O. Gyasi',
      'A. Boukarkar',
      'K. S. O. Kwakye',
      'M. S. Ellis',
      'A.-R. Ahmed',
      'J. J. Kponyo',
      'M. A. Basit',
      'N. Shoaib',
    ],
    venue: 'Microwave and Optical Technology Letters',
    year: 2023,
    pages: '1-8',
  },
  {
    kind: 'journal',
    title: 'Design of a Circularly Polarized Printed Open-Slot Antenna Using Theory of Characteristic Modes',
    authors: ['M. S. Ellis', 'Nana Afia Owusu-Achiaw', 'Stephen Asante Osei', 'David Nakojah'],
    venue: 'Microwave and Optical Technology Letters',
    year: 2023,
    pages: '1-9',
  },
  {
    kind: 'journal',
    title:
      'Design and Analysis of a Low-Profile Dual-Band Circularly Polarized Monopole Antenna Based on Characteristic Mode Analysis',
    authors: [
      'K. S. O. Kwakye',
      'Nouman Rasool',
      'K. O. Gyasi',
      'J. Abroquah',
      'M. S. Ellis',
      'O. L. Owusu',
      'A.-R. Rahman',
      'J. J. Kponyo',
    ],
    venue: 'Int. J. RF Microwave Computer-Aided Design',
    year: 2023,
    pages: '1-12',
  },
];

/** "IEICE Comm. Express • vol. 15, no. 1, pp. 17–20, 2026" */
function formatSource(pub: Publication): string {
  const details = [
    pub.volume && `vol. ${pub.volume}`,
    pub.number && `no. ${pub.number}`,
    pub.pages && `pp. ${pub.pages.replace('-', '–')}`,
    pub.articleNumber && `art. ${pub.articleNumber}`,
    [pub.month, pub.year].filter(Boolean).join(' '),
  ].filter(Boolean);
  return `${pub.venue} • ${details.join(', ')}`;
}

function toBibtex(pub: Publication): string {
  const surname = pub.authors[0].split(' ').pop()!.toLowerCase().replace(/[^a-z]/g, '');
  const firstWord =
    pub.title
      .toLowerCase()
      .split(/[^a-z]+/)
      .find((word) => word.length > 3) ?? 'paper';
  const fields: [string, string | undefined][] = [
    ['title', pub.title],
    ['author', pub.authors.join(' and ')],
    [pub.kind === 'conference' ? 'booktitle' : 'journal', pub.venue],
    ['year', String(pub.year)],
    ['month', pub.month?.replace('.', '')],
    ['volume', pub.volume],
    ['number', pub.number],
    ['pages', pub.pages?.replace('-', '--')],
    ['eid', pub.articleNumber],
  ];
  const body = fields
    .filter(([, value]) => value)
    .map(([key, value]) => `  ${key}={${value}}`)
    .join(',\n');
  const entryType = pub.kind === 'conference' ? 'inproceedings' : 'article';
  return `@${entryType}{${surname}${pub.year}${firstWord},\n${body}\n}`;
}

const years = [...new Set(publications.map((pub) => pub.year))].sort((a, b) => b - a);

export function RecentPublications() {
  const [selectedYear, setSelectedYear] = useState(years[0]);
  const filteredPublications = publications.filter((pub) => pub.year === selectedYear);

  return (
    <section className="py-16 lg:py-24 bg-surface-container-lowest">
      <div className="max-w-container-max mx-auto px-6 lg:px-12 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-variant pb-4">
          <h2 className="font-headline-lg text-headline-lg text-primary">
            Recent Publications
          </h2>
          <div className="flex gap-2">
            {years.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                aria-pressed={selectedYear === year}
                className={`cursor-pointer font-label-caps text-[12px] px-4 py-1.5 border transition-all rounded-sm ${
                  selectedYear === year
                    ? 'border-primary text-primary bg-surface-container font-semibold'
                    : 'border-outline-variant text-outline hover:text-primary'
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          {filteredPublications.map((pub, index) => (
            <PublicationItem
              key={`${pub.year}-${index}`}
              title={pub.title}
              source={formatSource(pub)}
              authors={pub.authors.join(', ')}
              bibtex={toBibtex(pub)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
