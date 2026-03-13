import { Router, type IRouter } from "express";
import type { Request, Response } from "express";

const router: IRouter = Router();

const AFL_TEAMS = [
  "Adelaide Crows",
  "Brisbane Lions",
  "Carlton",
  "Collingwood",
  "Essendon",
  "Fremantle",
  "Geelong Cats",
  "Gold Coast Suns",
  "GWS Giants",
  "Hawthorn",
  "Melbourne",
  "North Melbourne",
  "Port Adelaide",
  "Richmond",
  "St Kilda",
  "Sydney Swans",
  "West Coast Eagles",
  "Western Bulldogs",
];

const VENUES: Record<string, string> = {
  "MCG": "MCG, Melbourne",
  "Etihad": "Marvel Stadium, Melbourne",
  "SCG": "SCG, Sydney",
  "Gabba": "The Gabba, Brisbane",
  "Optus": "Optus Stadium, Perth",
  "GMHBA": "GMHBA Stadium, Geelong",
  "Adelaide Oval": "Adelaide Oval, Adelaide",
  "Marvel": "Marvel Stadium, Melbourne",
  "Docklands": "Marvel Stadium, Melbourne",
};

type FormResult = "W" | "L" | "D";

function generateForm(): FormResult[] {
  const results: FormResult[] = ["W", "L", "D"];
  return Array.from({ length: 5 }, () => results[Math.floor(Math.random() * results.length)]) as FormResult[];
}

function formWinRate(form: FormResult[]): number {
  const wins = form.filter((r) => r === "W").length;
  return Math.round((wins / form.length) * 100) / 100;
}

function generateOdds(homeAdvantage: number = 1.1) {
  const rawHome = 1.2 + Math.random() * 2.0;
  const rawAway = rawHome * homeAdvantage * (0.8 + Math.random() * 0.5);
  const homeOdds = Math.round(rawHome * 100) / 100;
  const awayOdds = Math.round(rawAway * 100) / 100;
  const homeImplied = Math.round((1 / homeOdds) * 100) / 100;
  const awayImplied = Math.round((1 / awayOdds) * 100) / 100;
  return { homeOdds, awayOdds, homeImplied, awayImplied };
}

type InjuryStatus = "out" | "doubtful" | "questionable" | "probable";

const INJURY_TYPES = [
  "hamstring strain",
  "knee soreness",
  "ankle sprain",
  "shoulder injury",
  "calf tightness",
  "quad strain",
  "hip flexor",
  "concussion protocol",
  "back soreness",
  "groin strain",
];

const PLAYER_NAMES = [
  "T. Smith", "J. Brown", "M. Johnson", "B. Williams", "C. Jones",
  "D. Davis", "R. Miller", "K. Wilson", "A. Moore", "L. Taylor",
  "J. Anderson", "C. Thomas", "M. Jackson", "R. White", "K. Harris",
  "N. Thompson", "A. Martinez", "C. Robinson", "D. Clark", "M. Rodriguez",
];

function generateInjuries(teamName: string): Array<{ player: string; status: InjuryStatus; injury: string }> {
  const count = Math.floor(Math.random() * 4);
  return Array.from({ length: count }, () => ({
    player: PLAYER_NAMES[Math.floor(Math.random() * PLAYER_NAMES.length)],
    status: (["out", "doubtful", "questionable", "probable"] as InjuryStatus[])[
      Math.floor(Math.random() * 4)
    ],
    injury: INJURY_TYPES[Math.floor(Math.random() * INJURY_TYPES.length)],
  }));
}

function generateHeadToHead(home: string, away: string) {
  const homeWins = Math.floor(Math.random() * 20) + 3;
  const awayWins = Math.floor(Math.random() * 20) + 3;
  const draws = Math.floor(Math.random() * 3);
  const lastWinner = Math.random() > 0.5 ? home : away;
  const margin = Math.floor(Math.random() * 60) + 1;
  return {
    homeWins,
    awayWins,
    draws,
    lastResult: `${lastWinner} by ${margin} pts`,
  };
}

function generateWeather() {
  const conditions = ["Sunny", "Partly Cloudy", "Overcast", "Light Rain", "Windy", "Clear"];
  return {
    condition: conditions[Math.floor(Math.random() * conditions.length)],
    tempCelsius: Math.round((12 + Math.random() * 18) * 10) / 10,
    windKph: Math.round(Math.random() * 40),
  };
}

function generateExpertTips() {
  const homePercent = Math.round(30 + Math.random() * 40);
  return {
    homePercent,
    awayPercent: 100 - homePercent,
    totalExperts: Math.floor(Math.random() * 20) + 10,
  };
}

function generatePublicTips() {
  const homePercent = Math.round(30 + Math.random() * 40);
  return {
    homePercent,
    awayPercent: 100 - homePercent,
  };
}

function getUpcomingMatches(round: string) {
  const pairs: [string, string][] = [
    ["Geelong Cats", "Collingwood"],
    ["Carlton", "Richmond"],
    ["Sydney Swans", "Brisbane Lions"],
    ["Melbourne", "Hawthorn"],
    ["Essendon", "Port Adelaide"],
    ["GWS Giants", "Adelaide Crows"],
    ["Western Bulldogs", "St Kilda"],
    ["West Coast Eagles", "Fremantle"],
    ["North Melbourne", "Gold Coast Suns"],
  ];

  const venueList = ["GMHBA", "MCG", "SCG", "Gabba", "Optus", "Adelaide Oval", "Marvel", "Docklands", "Etihad"];

  const baseDate = new Date("2026-03-14T14:30:00+11:00");

  return pairs.map(([home, away], idx) => {
    const matchDate = new Date(baseDate.getTime() + idx * 6 * 60 * 60 * 1000);
    const homeForm = generateForm();
    const awayForm = generateForm();
    const { homeOdds, awayOdds, homeImplied, awayImplied } = generateOdds();

    return {
      id: `match-${round}-${idx + 1}`,
      round,
      homeTeam: home,
      awayTeam: away,
      venue: VENUES[venueList[idx % venueList.length]] || "MCG, Melbourne",
      dateTime: matchDate.toISOString(),
      homeOdds: { team: home, odds: homeOdds, impliedProbability: homeImplied },
      awayOdds: { team: away, odds: awayOdds, impliedProbability: awayImplied },
      homeForm: { last5: homeForm, winRate: formWinRate(homeForm) },
      awayForm: { last5: awayForm, winRate: formWinRate(awayForm) },
      homeInjuries: generateInjuries(home),
      awayInjuries: generateInjuries(away),
      expertTips: generateExpertTips(),
      publicTips: generatePublicTips(),
      headToHead: generateHeadToHead(home, away),
      weather: generateWeather(),
      status: "upcoming" as const,
    };
  });
}

function generateStandings() {
  const shuffled = [...AFL_TEAMS].sort(() => Math.random() - 0.5);
  return shuffled.map((team, idx) => {
    const played = 3 + Math.floor(Math.random() * 3);
    const wins = Math.floor(Math.random() * (played + 1));
    const draws = Math.random() > 0.9 ? 1 : 0;
    const losses = played - wins - draws;
    const form = generateForm().slice(0, Math.min(played, 5));
    return {
      position: idx + 1,
      team,
      played,
      wins,
      losses: Math.max(0, losses),
      draws,
      percentage: Math.round((80 + Math.random() * 80) * 10) / 10,
      points: wins * 4 + draws * 2,
      form,
    };
  })
    .sort((a, b) => b.points - a.points || b.percentage - a.percentage)
    .map((entry, idx) => ({ ...entry, position: idx + 1 }));
}

router.get("/matches", (_req: Request, res: Response) => {
  const round = (_req.query.round as string) || "Round 3";
  const matches = getUpcomingMatches(round);
  res.json(matches);
});

router.get("/matches/:matchId/tip", (req: Request, res: Response) => {
  const { matchId } = req.params;
  const round = matchId.split("-")[1] || "Round 3";
  const matches = getUpcomingMatches(round);
  const matchIndex = parseInt(matchId.split("-")[2] || "1") - 1;
  const match = matches[matchIndex] || matches[0];

  const homeScore =
    match.homeOdds.impliedProbability * 100 +
    match.homeForm.winRate * 30 +
    (match.homeInjuries.filter((i) => i.status === "out").length * -8) +
    match.expertTips.homePercent * 0.3;

  const awayScore =
    match.awayOdds.impliedProbability * 100 +
    match.awayForm.winRate * 30 +
    (match.awayInjuries.filter((i) => i.status === "out").length * -8) +
    match.expertTips.awayPercent * 0.3;

  const totalScore = homeScore + awayScore;
  const recommendHome = homeScore > awayScore;
  const recommendedTeam = recommendHome ? match.homeTeam : match.awayTeam;
  const confidence = Math.round((Math.max(homeScore, awayScore) / totalScore) * 100);

  const keyFactors: string[] = [];

  if (recommendHome) {
    keyFactors.push(`${match.homeTeam} has home ground advantage`);
    if (match.homeForm.winRate > 0.6) keyFactors.push(`Strong recent form (${match.homeForm.last5.join("")})`);
    if (match.homeOdds.impliedProbability > match.awayOdds.impliedProbability) {
      keyFactors.push(`Bookmakers favour ${match.homeTeam} at $${match.homeOdds.odds}`);
    }
    if (match.awayInjuries.filter((i) => i.status === "out").length > 1) {
      keyFactors.push(`${match.awayTeam} missing key players through injury`);
    }
    if (match.expertTips.homePercent > 55) {
      keyFactors.push(`${match.expertTips.homePercent}% of expert tipsters backing ${match.homeTeam}`);
    }
  } else {
    keyFactors.push(`${match.awayTeam} performing strongly away from home`);
    if (match.awayForm.winRate > 0.6) keyFactors.push(`Impressive recent form (${match.awayForm.last5.join("")})`);
    if (match.awayOdds.impliedProbability > match.homeOdds.impliedProbability) {
      keyFactors.push(`Bookmakers favour ${match.awayTeam} at $${match.awayOdds.odds}`);
    }
    if (match.homeInjuries.filter((i) => i.status === "out").length > 1) {
      keyFactors.push(`${match.homeTeam} missing key players through injury`);
    }
    if (match.expertTips.awayPercent > 55) {
      keyFactors.push(`${match.expertTips.awayPercent}% of expert tipsters backing ${match.awayTeam}`);
    }
  }

  if (keyFactors.length < 3) {
    keyFactors.push(`Head-to-head record favours ${match.headToHead.homeWins > match.headToHead.awayWins ? match.homeTeam : match.awayTeam}`);
  }

  const riskLevel: "low" | "medium" | "high" =
    confidence > 65 ? "low" : confidence > 55 ? "medium" : "high";

  const reasoning = `Based on comprehensive analysis of ${match.round}: ${recommendedTeam} present the strongest value. ` +
    `The betting markets give them a ${Math.round((recommendHome ? match.homeOdds.impliedProbability : match.awayOdds.impliedProbability) * 100)}% implied probability, ` +
    `${recommendHome ? match.expertTips.homePercent : match.expertTips.awayPercent}% of expert tipsters agree, ` +
    `and their recent form of ${recommendHome ? match.homeForm.last5.join("") : match.awayForm.last5.join("")} shows ${confidence > 60 ? "strong" : "reasonable"} momentum. ` +
    `${match.weather.windKph > 30 ? "High wind conditions may keep scores lower and favour the more experienced team. " : ""}` +
    `Confidence level is ${confidence}%.`;

  res.json({
    matchId,
    recommendedTeam,
    confidence,
    reasoning,
    keyFactors,
    riskLevel,
  });
});

router.get("/standings", (_req: Request, res: Response) => {
  res.json(generateStandings());
});

export default router;
