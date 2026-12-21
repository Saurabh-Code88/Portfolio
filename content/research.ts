export type Research = {
  title: string;
  summary: string;
  venue: string;
  year: number;
  stack: string[];
  finding: string;
  coAuthors: string[];
  advisor: string;
  institution: string;
  objective: string;
  methodology: string;
  contribution: string | null;
  comparison: { name: string; role: string; technology?: string }[];
  conciseFinding: string;
};

export const researchCopy = {
  eyebrow: "Academic research",
  technologyLabel: "Technology",
  findingLabel: "Finding",
  coAuthorsLabel: "Co-authors",
  advisorLabel: "Advisor",
  objectiveLabel: "Research objective",
  methodologyLabel: "Methodology",
  contributionLabel: "Personal contribution",
  comparisonLabel: "Parallel comparison for stock closing-price prediction",
  detailsLabel: "Read the full research summary",
} as const;

export const research: Research[] = [
  {
    title: "Cross-stack reproduction of a Quantum Elman Neural Network",
    summary: "A cross-stack reproduction for stock closing-price prediction.",
    venue: "Elsevier ICMLDE 5.0",
    year: 2026,
    stack: ["IBM Qiskit", "Microsoft Q#", "React", "Recharts"],
    finding:
      "The classical Elman baseline beat both quantum reproductions on all six global indices; equivalent amplitude encoding across Qiskit and Q# did not produce equivalent optimization trajectories.",
    coAuthors: ["Yashraj Jadam", "Pavitra Sharma"],
    advisor: "Dr. Himanshu Agrawal",
    institution: "JIIT Noida",
    objective:
      "Predict stock closing prices through a cross-stack Quantum Elman Neural Network reproduction.",
    methodology:
      "Compare a classical Elman baseline with quantum reproductions in Qiskit and Q#. The two quantum implementations use equivalent amplitude encoding.",
    contribution: null,
    comparison: [
      { name: "Classical ENN", role: "Baseline" },
      { name: "Qiskit", role: "QENN", technology: "IBM Qiskit" },
      { name: "Q#", role: "QENN" },
    ],
    conciseFinding:
      "Classical ENN outperformed both quantum reproductions on all six indices. Qiskit and Q# optimization differed despite equivalent amplitude encoding.",
  },
];
