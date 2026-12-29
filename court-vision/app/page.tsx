import Link from "next/link";
import HomeMotion, { HomeMotionToggle } from "./components/HomeMotion";
import { ReplayOpeningIntro } from "./components/OpeningIntro";
import "./home.css";

function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg className="cv-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {down ? <path d="M12 4v15m-6-6 6 6 6-6"/> : <path d="M4 12h15m-6-6 6 6-6 6"/>}
    </svg>
  );
}
function Cta({ href, children, primary = false }: { href: string; children: React.ReactNode; primary?: boolean }) {
  return <Link className={primary ? "cv-cta cv-cta-primary" : "cv-cta cv-cta-outline"} href={href}>{children}<Arrow /></Link>;
}
function ScrollBall() {
  return <div className="cv-ball-route" aria-hidden="true">
    <div className="cv-ball-track"/>
    <div className="cv-scroll-ball">
      <svg viewBox="0 0 48 48" width="48" height="48">
        <defs><radialGradient id="cv-ball-fill" cx="34%" cy="26%" r="76%"><stop stopColor="#ffd287"/><stop offset=".43" stopColor="#ee993a"/><stop offset="1" stopColor="#a85519"/></radialGradient><clipPath id="cv-ball-clip"><circle cx="24" cy="24" r="21"/></clipPath></defs>
        <circle cx="24" cy="24" r="21" fill="url(#cv-ball-fill)" stroke="#ffcb76" strokeWidth="1.25"/>
        <g stroke="#4a2816" strokeWidth="1.9" fill="none" clipPath="url(#cv-ball-clip)">
          <path d="M24 2v44M2 24h44M9 6Q25 24 9 42M39 6Q23 24 39 42"/>
        </g>
      </svg>
    </div>
  </div>;
}
function CompareArtwork() {
  return (
    <div className="cv-glass cv-compare-demo" aria-hidden="true">
      <div className="cv-art-label"><span className="cv-live-dot"/> CAREER COMPARISON <span>01 / 02</span></div>
      <div className="cv-compare-names">
        <div><span className="cv-initial cv-initial-gold">MJ</span><strong>Jordan</strong><small>1990s · SG</small></div>
        <span className="cv-versus">VS</span>
        <div><span className="cv-initial">LJ</span><strong>LeBron</strong><small>2010s · SF</small></div>
      </div>
      <div className="cv-demo-stat"><strong>6</strong><span>Championships</span><strong>4</strong></div>
      <div className="cv-demo-bars"><i style={{width:"100%"}}/><i style={{width:"66.67%"}}/></div>
      <div className="cv-demo-stat"><strong>5</strong><span>MVP awards</span><strong>4</strong></div>
      <div className="cv-demo-bars"><i style={{width:"100%"}}/><i style={{width:"80%"}}/></div>
      <div className="cv-art-footer"><span>THE NUMBERS. YOUR CRITERIA.</span><Arrow /></div>
    </div>
  );
}
function RankingsArtwork() {
  return (
    <div className="cv-glass cv-rank-demo" aria-hidden="true">
      <div className="cv-art-label"><span className="cv-live-dot"/> CUSTOM RANKINGS <span>YOUR RULES</span></div>
      <div className="cv-rank-head"><div><small>BUILD YOUR CRITERIA</small><strong>What matters most?</strong></div><div className="cv-weight-icon">≋</div></div>
      {[["Longevity", "79%"], ["Postseason", "58%"], ["Accolades", "90%"]].map(([name,width])=>
        <div className="cv-demo-weight" key={name}><span>{name}</span><div><i style={{width}}/><b style={{left:width}}/></div></div>
      )}
      <div className="cv-art-footer"><span>EVERY FAN SEES IT DIFFERENTLY.</span><Arrow /></div>
    </div>
  );
}
function PlayersArtwork() {
  const cards = [
    {name:"Larry Bird",era:"80s",pos:"SF",color:"cv-card-80",initial:"LB"},
    {name:"Michael Jordan",era:"90s",pos:"SG",color:"cv-card-90",initial:"MJ"},
    {name:"Stephen Curry",era:"10s",pos:"PG",color:"cv-card-10",initial:"SC"},
  ];
  return (
    <div className="cv-player-deck" aria-hidden="true">
      {cards.map(c=><div className={"cv-collectible "+c.color} key={c.name}>
        <div className="cv-card-label"><span>CV</span><span>{c.era}</span></div>
        <div className="cv-card-art"><svg viewBox="0 0 100 84" aria-hidden="true"><path d="M4 80V4h92v76H4M50 4v76M4 24h25v36H4m92-36H71v36h25"/><circle cx="50" cy="42" r="18"/><path d="M29 9a36 36 0 0 1 0 66M71 9a36 36 0 0 0 0 66"/></svg><span>{c.initial}</span></div>
        <div className="cv-card-info"><span>{c.name}</span><small>{c.pos} · CAREER</small></div>
      </div>)}
      <p className="cv-deck-caption">ERA-INSPIRED DESIGN CONCEPT</p>
    </div>
  );
}
function StartingFiveArtwork() {
  return (
    <div className="cv-glass cv-five-demo" aria-hidden="true">
      <div className="cv-art-label"><span className="cv-live-dot"/> STARTING FIVE <span>BUILD YOUR TEAM</span></div>
      <div className="cv-court-demo">
        <svg viewBox="0 0 340 190" preserveAspectRatio="none" aria-hidden="true">
          <path d="M9 9h322v172H9zM9 181h322M127 9v62h86V9M127 71a43 43 0 0 0 86 0M170 9v10M159 19h22M36 9v30a134 112 0 0 0 268 0V9"/>
          <circle cx="170" cy="181" r="37"/>
        </svg>
        <span className="cv-court-pg">PG</span><span className="cv-court-sg">SG</span><span className="cv-court-sf">SF</span><span className="cv-court-pf">PF</span><span className="cv-court-c">C</span>
      </div>
      <div className="cv-art-footer"><span>FIVE LEGENDS. ONE LINEUP.</span><Arrow /></div>
    </div>
  );
}
const features = [
  { n:"01", kicker:"COMPARE", title:<>The debate<br/>starts here.</>, description:"Put any two players side by side. Explore career stats, honors and postseason performance, then see who leads based on what matters to you.", href:"/compare", action:"Compare players", visual:<CompareArtwork /> },
  { n:"02", kicker:"RANKINGS", title:<>Your list.<br/>Your rules.</>, description:"Forget one-size-fits-all rankings. Set your own priorities, from longevity to championships, and watch the rankings respond.", href:"/rankings", action:"Build your rankings", visual:<RankingsArtwork /> },
  { n:"03", kicker:"PLAYERS", title:<>Every era.<br/>Every story.</>, description:"Explore the careers that shaped basketball. Find players by decade or position, discover their accomplishments, and see the numbers behind the stories.", href:"/players", action:"Explore the roster", visual:<PlayersArtwork /> },
  { n:"04", kicker:"STARTING FIVE", title:<>Build a team<br/>for the ages.</>, description:"Pick your dream starting five across basketball history. See how their roles fit together, discover your lineup’s strengths, and imagine the matchups.", href:"/starting-five", action:"Build your five", visual:<StartingFiveArtwork /> },
];
export default function Home() {
  return (
    <HomeMotion>
      <section className="cv-hero" data-hero aria-labelledby="home-title">
        <div className="cv-hero-graphic" aria-hidden="true">
          <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" fill="none">
            <g stroke="currentColor" strokeWidth="1.35">
              <rect x="52" y="48" width="896" height="504" rx="2"/>
              <path d="M500 48v504M52 202h170v196H52m896-196H778v196h170M95 288v24m810-24v24"/>
              <circle cx="500" cy="300" r="64"/>
              <path d="M222 202a98 98 0 0 1 0 196m556-196a98 98 0 0 0 0 196M52 100h74a240 240 0 0 1 0 400H52m896-400h-74a240 240 0 0 0 0 400h74"/>
              <circle cx="110" cy="300" r="13"/><circle cx="890" cy="300" r="13"/>
            </g>
          </svg>
        </div>
        <div className="cv-hero-shade" aria-hidden="true"/>
        <div className="cv-hero-inner">
          <p className="cv-eyebrow"><span className="cv-kicker-line"/> BASKETBALL, REIMAGINED</p>
          <h1 id="home-title" className="cv-hero-title">COURT <span>VISION</span></h1>
          <p className="cv-hero-slogan">See the game differently.</p>
          <p className="cv-hero-description">Your perspective. Your criteria. Rank the greats and share comparisons with friends. All-time simulator coming soon.</p>
          <div className="cv-hero-actions"><Cta href="/compare" primary>Start comparing</Cta><a className="cv-cta cv-cta-outline" href="#features">Explore features<Arrow down/></a></div>
        </div>
        <a href="#features" className="cv-scroll-cue" aria-label="Scroll to explore features"><span/> SCROLL TO EXPLORE</a>
        <div className="cv-hero-meta">
          <HomeMotionToggle />
        </div>
      </section>

      <section className="cv-features" id="features" aria-labelledby="features-title">
        <ScrollBall />
        <div className="cv-feature-intro" data-reveal>
          <span className="cv-eyebrow"><span className="cv-kicker-line"/> THE EXPERIENCE</span>
          <h2 id="features-title">More than a stat sheet.</h2>
          <p>Basketball history is full of perspectives. Court Vision gives you the tools to explore yours.</p>
        </div>
        {features.map((feature,index)=>(
          <article className={"cv-feature "+(index%2 ? "cv-feature-reverse":"")} key={feature.n} data-reveal>
            <div className="cv-feature-text">
              <div className="cv-feature-index"><span>{feature.n}</span><span/>{feature.kicker}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <Link className="cv-feature-link" href={feature.href}>{feature.action}<Arrow/></Link>
            </div>
            <div className="cv-feature-visual">{feature.visual}</div>
          </article>
        ))}
        <article className="cv-simulator-banner" data-reveal>
          <div><span className="cv-eyebrow"><span className="cv-kicker-line"/> ON THE HORIZON</span><h3>What if they actually played?</h3><p>Take your all-time lineups onto the court. The Court Vision team simulator is in development.</p></div>
          <span className="cv-coming-soon">COMING SOON</span>
        </article>
      </section>
      <footer className="cv-home-footer">
        <div><span className="cv-footer-brand">COURT <b>VISION</b></span><p>Passion for the game. Perspective in the debate.</p></div>
        <ReplayOpeningIntro />
      </footer>
    </HomeMotion>
  );
}
