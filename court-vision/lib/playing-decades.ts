// Actual NBA regular-season or playoff appearances, not signature-era labels.
// Add only verified decades for a new profile; never guess from its label.
type Decade = `${number}s`;

const published = {
  michael_jordan: ["1980s", "1990s", "2000s"],
  lebron_james: ["2000s", "2010s", "2020s"],
  hakeem_olajuwon: ["1980s", "1990s", "2000s"],
  oscar_robertson: ["1960s", "1970s"],
} satisfies Record<string, readonly Decade[]>;

const preview = {
  fixture_guard: ["2010s", "2020s"],
  fixture_forward: ["1990s"],
} satisfies Record<string, readonly Decade[]>;

function decadeIndex(fixtures: boolean): Record<string, readonly Decade[]> {
  return fixtures ? preview : published;
}

export function getPlayingDecades(externalId: string | null, fixtures = false): readonly Decade[] {
  const index = decadeIndex(fixtures);
  return externalId && Object.hasOwn(index, externalId) ? index[externalId] : [];
}

export function availablePlayingDecades(fixtures = false): Decade[] {
  return [...new Set(Object.values(decadeIndex(fixtures)).flat())].sort();
}

export function parsePlayingDecade(value: unknown, fixtures = false): Decade | undefined {
  return availablePlayingDecades(fixtures).find(decade => decade === value);
}

export function playerIdsActiveIn(decade: Decade, fixtures = false): string[] {
  return Object.entries(decadeIndex(fixtures))
    .filter(([, decades]) => decades.includes(decade))
    .map(([externalId]) => externalId);
}
