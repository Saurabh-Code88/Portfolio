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
  motivation: string;
  evaluation: string;
  implications: string;
  disclosure: string;
  scope: string;
  chapterMethodology: string;
  chapterEvaluation: string;
  chapterImplications: string;
  chapterMotivation: string;
  results: { index: string; enn: number; qiskit: number; qsharp: number }[];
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
  motivationLabel: "Why reproduce it?",
  evaluationLabel: "Evaluation",
  implicationsLabel: "What this means",
  resultsLabel: "Mean NMSE / lower is better",
  resultsSource: "Manuscript, Table 4 / 10 runs / ENN with 100 hidden units",
  indexLabel: "Index",
  ennLabel: "ENN-100",
  qiskitLabel: "Qiskit",
  qsharpLabel: "Q#*",
  detailsLabel: "Read the full research summary",
} as const;

export const research: Research[] = [
  {
    title:
      "Cross-Stack Reproduction of a Quantum Elman Neural Network for Stock Closing-Price Prediction: Classical ENN, Qiskit, and Q#",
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
      "Reproduce a 6 x 5 x 1 QENN with recurrent context and per-epoch DCQGA learning-rate tuning. Compare against a PyTorch Elman baseline across five hidden sizes.",
    motivation:
      "Does the same quantum-inspired recurrent model reproduce reliably across software stacks? Test portability, not a new architecture or a claim of quantum advantage.",
    evaluation:
      "Six-step windows; chronological 80/20 split, no shuffling; global min-max normalization to [-1, 1]. Mean NMSE over 10 runs.",
    implications:
      "Matching pre-training amplitudes does not ensure matching optimization. Dataset-window differences limit comparison with the original study; walk-forward normalization and full-distribution significance tests remain future work.",
    disclosure:
      "*Q# results used host-side fallback, not the compiled Q#/Azure runtime. Software simulation only; global normalization leaves a look-ahead risk.",
    scope: "3 pipelines / 6 market indices / 2 quantum stacks",
    results: [
      { index: "BSE", enn: 0.0092, qiskit: 0.3595, qsharp: 0.2675 },
      { index: "NASDAQ", enn: 0.0129, qiskit: 0.34, qsharp: 0.2403 },
      { index: "HSI", enn: 0.0096, qiskit: 0.3071, qsharp: 0.2253 },
      { index: "SSE", enn: 0.0046, qiskit: 0.6114, qsharp: 0.4997 },
      { index: "Russell 2000", enn: 0.0078, qiskit: 0.3489, qsharp: 0.2562 },
      { index: "TAIEX", enn: 0.0214, qiskit: 0.4413, qsharp: 0.32 },
    ],
    chapterMethodology:
      "One recurrent QENN specification, per-epoch DCQGA tuning; a classical ENN baseline at five hidden sizes.",
    chapterEvaluation:
      "Six-step windows, chronological 80/20 split. Global min-max normalization; NMSE averaged over 10 runs.",
    chapterMotivation:
      "Can one quantum-inspired recurrent model reproduce reliably across independent software stacks?",
    chapterImplications:
      "Equivalent encoding is not equivalent training. Dataset scope and global normalization limit the conclusions.",
    contribution: null,
    comparison: [
      { name: "Classical ENN", role: "PyTorch baseline" },
      { name: "Qiskit QENN", role: "Aer simulator", technology: "IBM Qiskit" },
      { name: "Q# QENN", role: "Host-side fallback" },
    ],
    conciseFinding:
      "Classical ENN-100 led on every index. This software-simulated comparison shows no quantum advantage.",
  },
];
