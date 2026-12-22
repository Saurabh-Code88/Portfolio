export type Experience = {
  role: string;
  organization: string;
  startDate: string;
  endDate: string;
  highlights: string[];
  note: string;
  logo: string;
  employment?: string;
  location?: string;
  skills?: string[];
};

export type Education = {
  qualification: string;
  institution: string;
  location: string;
  startYear: number;
  endYear: number;
  logo: string;
};

export type Certification = {
  name: string;
  issuer: string;
  year: number;
  logo: string;
  certificateUrl: string;
};

export const experienceCopy = {
  dateConfirmationLabel: "Note",
  certificateLabel: "View Certificate",
} as const;

export const experience: Experience[] = [
  {
    role: "Research Associate",
    organization: "INJ Partners",
    startDate: "June 2026",
    endDate: "September 2026",
    employment: "Full-time",
    location: "Noida, India / On-site",
    skills: ["SQL", "Data Analysis"],
    highlights: [],
    note: "",
    logo: "/icons/professional/inj-partners.png",
  },
  {
    role: "Backend Developer Intern",
    organization: "Unified Mentor Pvt Ltd",
    logo: "/icons/professional/unified-mentor.png",
    startDate: "July 2025",
    endDate: "December 2025",
    highlights: [
      "Built 30+ modular backend components with Node.js and Express.",
      "Built and integrated REST APIs with database-backed services; refactored server-side architecture for reuse and scalability.",
    ],
    note: "",
  },
];

export const education: Education[] = [
  {
    qualification: "B.Tech Computer Science",
    institution: "Jaypee Institute of Information Technology",
    logo: "/icons/professional/jiit.png",
    location: "Noida",
    startYear: 2022,
    endYear: 2026,
  },
];

export const certifications: Certification[] = [
  { name: "GitHub Foundations", issuer: "GitHub", year: 2026, logo: "/icons/professional/github-foundations.svg", certificateUrl: "/certificates/github-foundations.png" },
  { name: "Data Analytics with Python", issuer: "NPTEL, IIT Roorkee", year: 2026, logo: "/icons/professional/nptel.png", certificateUrl: "/certificates/data-analytics-python.png" },
];
