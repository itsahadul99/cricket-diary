export type Match = {
  slug: string; teamA: string; teamB: string; shortA: string; shortB: string;
  competition: string; leagueSlug: string; format: string; ground: string; city: string;
  startsAt: string; endsAt?: string; status: string; source: string; sourceLabel: string; demoAverage: number; demoRatings: number;
  apiId?: string; statusText?: string; scoreLines?: string[]; teamAImg?: string; teamBImg?: string; hasSquad?: boolean;
};
const BBL="https://bbl-guide-2026.pages.dev/schedule/", SCHED="https://cricketschedule.com/", UPC="https://bangla.aajtak.in/live-score/upcoming";
export const matches: Match[] = [
 ["australia-vs-new-zealand-2026-12-26","Australia","New Zealand","AUS","NZ","New Zealand tour of Australia · 3rd Test","international-cricket","Test","Melbourne Cricket Ground","Melbourne","2026-12-25T23:30:00Z","https://www.cricket.com.au/matches",4.7,689],
 ["perth-scorchers-vs-sydney-thunder-2026-12-30","Perth Scorchers","Sydney Thunder","SCO","THU","Big Bash League · Match 17","big-bash-league","T20 League","Perth Stadium","Perth","2026-12-30T08:15:00Z","https://www.cricket.com.au/matches",4.2,231],
 ["south-africa-women-vs-india-women-2026-12-30","South Africa Women","India Women","SA-W","IND-W","India Women tour of South Africa · 3rd T20I","international-cricket","T20I","TBA venue","South Africa","2026-12-30T16:00:00Z","https://www.cricket.com.au/matches",4.1,98],
 ["adelaide-strikers-vs-melbourne-stars-2026-12-31","Adelaide Strikers","Melbourne Stars","STR","STA","Big Bash League","big-bash-league","T20 League","Adelaide Oval","Adelaide","2026-12-31T08:15:00Z",BBL,4.1,128],
 ["melbourne-renegades-vs-sydney-sixers-2027-01-01","Melbourne Renegades","Sydney Sixers","REN","SIX","Big Bash League","big-bash-league","T20 League","MCG","Melbourne","2027-01-01T05:00:00Z",BBL,4.3,214],
 ["brisbane-heat-vs-hobart-hurricanes-2027-01-01","Brisbane Heat","Hobart Hurricanes","HEA","HUR","Big Bash League","big-bash-league","T20 League","The Gabba","Brisbane","2027-01-01T08:15:00Z",BBL,4.0,167],
 ["sydney-thunder-vs-perth-scorchers-2027-01-02","Sydney Thunder","Perth Scorchers","THU","SCO","Big Bash League","big-bash-league","T20 League","ENGIE Stadium","Sydney","2027-01-02T08:15:00Z",BBL,3.9,143],
 ["india-vs-zimbabwe-2027-01-03","India","Zimbabwe","IND","ZIM","Zimbabwe tour of India","international-cricket","ODI","Eden Gardens","Kolkata","2027-01-03T08:30:00Z",UPC,4.2,386],
 ["south-africa-vs-england-2027-01-03","South Africa","England","SA","ENG","England tour of South Africa","international-cricket","Test","The Wanderers Stadium","Johannesburg","2027-01-03T08:30:00Z",UPC,4.6,512],
 ["sydney-sixers-vs-adelaide-strikers-2027-01-03","Sydney Sixers","Adelaide Strikers","SIX","STR","Big Bash League","big-bash-league","T20 League","Manuka Oval","Canberra","2027-01-03T08:15:00Z",BBL,4.0,119],
 ["australia-vs-new-zealand-2027-01-04","Australia","New Zealand","AUS","NZ","Trans-Tasman Trophy","international-cricket","Test","SCG","Sydney","2027-01-03T23:30:00Z",UPC,4.7,689],
 ["melbourne-stars-vs-melbourne-renegades-2027-01-04","Melbourne Stars","Melbourne Renegades","STA","REN","Big Bash League","big-bash-league","T20 League","MCG","Melbourne","2027-01-04T07:05:00Z",BBL,4.5,301],
 ["perth-scorchers-vs-brisbane-heat-2027-01-04","Perth Scorchers","Brisbane Heat","SCO","HEA","Big Bash League","big-bash-league","T20 League","Optus Stadium","Perth","2027-01-04T10:15:00Z",BBL,4.1,176],
 ["india-vs-zimbabwe-2027-01-06","India","Zimbabwe","IND","ZIM","Zimbabwe tour of India","international-cricket","ODI","Rajiv Gandhi Stadium","Hyderabad","2027-01-06T08:30:00Z",SCHED,4.1,298],
 ["india-vs-zimbabwe-2027-01-09","India","Zimbabwe","IND","ZIM","Zimbabwe tour of India","international-cricket","ODI","Wankhede Stadium","Mumbai","2027-01-09T08:30:00Z",SCHED,4.3,342],
 ["south-africa-vs-england-2027-01-10","South Africa","England","SA","ENG","England tour of South Africa","international-cricket","ODI","Newlands","Cape Town","2027-01-10T08:30:00Z",UPC,4.2,264],
 ["brisbane-heat-vs-melbourne-renegades-2027-01-10","Brisbane Heat","Melbourne Renegades","HEA","REN","Big Bash League","big-bash-league","T20 League","The Gabba","Brisbane","2027-01-10T08:15:00Z",BBL,3.8,104],
 ["south-africa-vs-england-2027-01-13","South Africa","England","SA","ENG","England tour of South Africa","international-cricket","ODI","Mangaung Oval","Bloemfontein","2027-01-13T11:30:00Z",UPC,4.0,187],
].map(([slug,teamA,teamB,shortA,shortB,competition,leagueSlug,format,ground,city,startsAt,source,demoAverage,demoRatings])=>({slug,teamA,teamB,shortA,shortB,competition,leagueSlug,format,ground,city,startsAt,source,sourceLabel:"Fixture source",status:"Upcoming",demoAverage,demoRatings} as Match));
export const leagues=[{slug:"big-bash-league",name:"Big Bash League",blurb:"Rate every BBL night game, derby and final you watch."},{slug:"international-cricket",name:"International Cricket",blurb:"Tests, ODIs and T20Is — your diary across national teams."}];
export const matchTitle=(m:Match)=>`${m.shortA} v ${m.shortB}`;
