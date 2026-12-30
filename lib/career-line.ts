export type CountingStat = "points" | "rebounds" | "assists" | "steals" | "blocks";
export type CareerLine = Record<CountingStat, number | null> & {
  games: number | null;
  seasons: number | null;
  fgPct: number | null;
  threePct: number | null;
  ftPct: number | null;
  tsPct: number | null;
  averages?: Partial<Record<CountingStat, number | null>>;
};

export type CareerProfile = {
  regular: CareerLine | null;
  playoffs: CareerLine | null;
  scope?: string;
  statsSource?: string;
  playoffSource?: string;
  seasonSource?: string;
  sourceCredits?: Partial<Record<"regular" | "playoffs", { url: string; label: string; licenseUrl?: string; licenseLabel?: string }[]>>;
  dataSource?: string;
  dataSourceLabel?: string;
  dataSourceLicense?: string;
  dataSourceLicenseLabel?: string;
  regularReboundsCredit?: { url: string; label: string; licenseUrl: string; licenseLabel: string };
  playoffShootingSource?: string;
  playoffAssistCorrectionSource?: string;
  playoffDefenseCorrectionSource?: string;
  regularDefenseCorrectionSource?: string;
  regularCorrectionSource?: string;
};

export function averageFor(line: CareerLine, stat: CountingStat) {
  const stored = line.averages?.[stat];
  if (stored != null) return stored;
  const total = line[stat];
  return line.games !== null && line.games > 0 && total !== null ? total / line.games : null;
}
