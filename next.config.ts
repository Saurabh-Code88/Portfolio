import type { NextConfig } from "next";
import { profileResume } from "./content/profile";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  async headers() {
    return [
      {
        source: profileResume.href,
        headers: [
          {
            key: "Content-Disposition",
            value: `attachment; filename="${profileResume.filename}"`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
