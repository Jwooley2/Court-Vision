// Vector adaptation of the founder-approved whiteboard intro. Wordmark outlines
// are rendered from Barlow Condensed Bold Italic (SIL OFL 1.1) to avoid font loading.
export default function OpeningArtwork() {
  return (
<svg className="cv-opening-artwork" viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="cv-intro-title cv-intro-desc">
<title id="cv-intro-title">Court Vision logo reveal</title><desc id="cv-intro-desc">A whiteboard basketball play is drawn with Xs and Os. The play becomes the Court Vision C and V logo.</desc>
<defs>
 <radialGradient id="cv-intro-dark"><stop stopColor="#1b1b1d"/><stop offset="1" stopColor="#0e0e10"/></radialGradient>
 <linearGradient id="cv-intro-metal" x2="0.85" y2="1"><stop stopColor="#c7c6bd"/><stop offset=".45" stopColor="#757873"/><stop offset="1" stopColor="#b0b1a8"/></linearGradient>
 <linearGradient id="cv-intro-board" x2=".8" y2="1"><stop stopColor="#fffef7"/><stop offset="1" stopColor="#e8e9e0"/></linearGradient>
 <filter id="cv-intro-shadow" x="-.3" y="-.3" width="1.6" height="1.6"><feDropShadow dx="0" dy="16" stdDeviation="18" floodOpacity=".4"/></filter>
 <clipPath id="cv-intro-surfaceClip"><rect x="151" y="69" width="658" height="394" rx="5"/></clipPath>
</defs>
<rect width="960" height="540" fill="url(#cv-intro-dark)"/>
<g id="cv-intro-boardLayer" opacity="0">
 <g filter="url(#cv-intro-shadow)">
  <rect x="137" y="55" width="686" height="422" rx="15" fill="#797a74"/>
  <rect x="141" y="59" width="678" height="414" rx="12" fill="url(#cv-intro-metal)"/>
  <rect x="151" y="69" width="658" height="394" rx="5" fill="url(#cv-intro-board)"/>
  <rect x="147" y="65" width="666" height="402" rx="7" fill="none" stroke="#545650" strokeOpacity=".48" strokeWidth="2"/>
  <circle cx="149" cy="66" r="2.5" fill="#55574e"/><circle cx="811" cy="66" r="2.5" fill="#55574e"/>
  <circle cx="149" cy="466" r="2.5" fill="#55574e"/><circle cx="811" cy="466" r="2.5" fill="#55574e"/>
 </g>
 <g clipPath="url(#cv-intro-surfaceClip)">
  <g fill="none" stroke="#8d9690" strokeWidth="1.7" opacity=".6">
   <rect x="184" y="94" width="592" height="344" rx="2"/>
   <path d="M480 94V438"/><circle cx="480" cy="266" r="44"/>
   <path d="M184 205H298V327H184 M776 205H662V327H776"/>
   <path d="M298 205A61 61 0 0 1 298 327 M662 205A61 61 0 0 0 662 327"/>
   <path d="M184 116H223 A150 150 0 0 1 223 416H184 M776 116H737 A150 150 0 0 0 737 416H776"/>
   <path d="M204 247V285 M756 247V285"/><circle cx="216" cy="266" r="9"/><circle cx="744" cy="266" r="9"/>
  </g>
  <g opacity=".14" fill="none" stroke="#8b968f" strokeWidth="9" strokeLinecap="round"><path d="M202 350l35 2 M715 157l18 -2 M499 112l26 1"/></g>
 </g>
 <rect x="634" y="468" width="138" height="9" rx="4" fill="#5a5c55"/>
 <rect x="654" y="465" width="78" height="9" rx="4" fill="#242627"/><rect x="654" y="465" width="16" height="9" rx="3" fill="#bd8622"/>
</g>
<g id="cv-intro-extraMarks" fill="none" strokeLinejoin="round" strokeLinecap="round">
 
 <g stroke="#344861" strokeWidth="6">
 <path id="cv-intro-m1" pathLength="1" d="M233 170a13 13 0 1 1 -26 0 13 13 0 1 1 26 0"/>
 <path id="cv-intro-m2" pathLength="1" d="M251 356a13 13 0 1 1 -26 0 13 13 0 1 1 26 0"/>
 <path id="cv-intro-m3" pathLength="1" d="M745 157a14 14 0 1 1 -28 0 14 14 0 1 1 28 0"/>
 </g>
 <g stroke="#ae583e" strokeWidth="6">
 <path id="cv-intro-m4" pathLength="1" d="M266 123l23 23m0 -23l-23 23"/>
 <path id="cv-intro-m5" pathLength="1" d="M701 384l24 24m0 -24l-24 24"/>
 <path id="cv-intro-m6" pathLength="1" d="M213 275l22 22m0 -22l-22 22"/>
 </g>
 <g stroke="#344861" strokeWidth="3.5">
 <path id="cv-intro-trail1" pathLength="1" d="M239 170Q280 190 298 151l-1 13m1 -13l-12 4"/>
 <path id="cv-intro-trail2" pathLength="1" d="M251 353Q288 393 329 367l-14 1m14 -1l-9 11"/>
 <path id="cv-intro-trail3" pathLength="1" d="M731 176Q743 239 689 267l9 -12m-9 12l15 -2"/>
 </g>
</g>
<g id="cv-intro-logo" transform="translate(261 95)">
 <g id="cv-intro-cStrokes" fill="none" stroke="#283442" strokeWidth="5" strokeLinecap="butt" strokeLinejoin="round">
  <path id="cv-intro-cMain" pathLength="1" d="M58 238 C-15 163 54 43 196 43 L204 43"/>
  <path id="cv-intro-cTail" pathLength="1" d="M58 238 C96 264 158 262 207 222"/>
 </g>
 <path id="cv-intro-arrowHead" d="M194 6L256 43L191 83Z" fill="#283442" opacity="0"/>
 <path id="cv-intro-vRoute" pathLength="1" d="M232 118 L281 243 L391 109" stroke="#283442" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" fill="none"/>
 <path id="cv-intro-vSolid" d="M208 105H259L283 211L367 88H422L309 272H262Z" fill="#fff3d7" opacity="0"/>
 <circle id="cv-intro-o" cx="58" cy="238" r="22" stroke="#283442" strokeWidth="6" fill="#f7f6ed" pathLength="1"/>
 <g id="cv-intro-x" fill="none" stroke="#b86b27" strokeWidth="7" strokeLinecap="butt">
 <path id="cv-intro-x1" pathLength="1" d="M299 38L340 79"/><path id="cv-intro-x2" pathLength="1" d="M340 38L299 79"/>
 </g>
</g>
<g id="cv-intro-wordmark" opacity="0">
 <g fill="#fff3d7" aria-hidden="true">
    <path transform="translate(247.500 433) scale(0.0930213 -0.0670000)" d="M35 157Q35 167 37 189L77 513Q87 602 146.5 655.0Q206 708 294 708Q374 708 420.0 663.5Q466 619 466 543Q466 533 464 513L462 502Q461 497 457.5 493.5Q454 490 449 490L335 485Q324 485 325 496L328 522Q329 526 329 534Q329 558 315.5 572.5Q302 587 279 587Q254 587 236.0 569.0Q218 551 214 522L172 177Q171 173 171 166Q171 142 184.5 127.5Q198 113 220 113Q246 113 264.0 130.5Q282 148 286 177L289 204Q290 209 293.5 212.5Q297 216 302 216L415 211Q420 211 423.0 207.5Q426 204 425 199L424 189Q413 99 353.0 45.5Q293 -8 206 -8Q127 -8 81.0 36.5Q35 81 35 157Z"/>
    <path transform="translate(291.160 433) scale(0.0930213 -0.0670000)" d="M35 158Q35 168 37 190L76 510Q87 600 147.0 654.0Q207 708 296 708Q377 708 424.0 663.5Q471 619 471 542Q471 532 469 510L430 190Q419 100 358.5 46.0Q298 -8 209 -8Q128 -8 81.5 36.5Q35 81 35 158ZM292 184 333 516Q334 520 334 528Q334 555 320.0 571.0Q306 587 282 587Q255 587 236.5 567.5Q218 548 214 516L173 184Q172 180 172 172Q172 145 186.0 129.0Q200 113 223 113Q251 113 269.5 132.5Q288 152 292 184Z"/>
    <path transform="translate(335.563 433) scale(0.0930213 -0.0670000)" d="M43 163Q43 187 45 199L105 688Q106 693 109.5 696.5Q113 700 118 700H231Q242 700 242 688L180 185Q179 180 179 171Q179 145 192.0 129.0Q205 113 227 113Q252 113 269.5 133.0Q287 153 291 185L353 688Q354 693 357.5 696.5Q361 700 366 700H480Q485 700 488.0 696.5Q491 693 490 688L430 199Q419 105 359.0 48.5Q299 -8 212 -8Q134 -8 88.5 38.5Q43 85 43 163Z"/>
    <path transform="translate(380.618 433) scale(0.0930213 -0.0670000)" d="M279 10 238 286Q236 290 233 290H201Q195 290 195 285L162 12Q161 7 157.0 3.5Q153 0 148 0H35Q30 0 27.0 3.5Q24 7 25 12L108 688Q109 693 112.5 696.5Q116 700 121 700H317Q389 700 432.0 652.5Q475 605 475 526Q475 502 473 489Q466 431 438.5 385.5Q411 340 369 315Q367 314 366.0 312.5Q365 311 366 309L419 14V12Q419 7 415.5 3.5Q412 0 407 0H291Q281 0 279 10ZM231 574 210 403Q208 398 214 398H257Q291 398 314.0 428.0Q337 458 337 507Q337 540 321.5 559.5Q306 579 280 579H236Q231 579 231 574Z"/>
    <path transform="translate(424.929 433) scale(0.0930213 -0.0670000)" d="M496 688 484 591Q483 586 479.5 582.5Q476 579 471 579H349Q347 579 345.5 577.5Q344 576 344 574L275 12Q274 7 270.5 3.5Q267 0 262 0H148Q143 0 140.0 3.5Q137 7 138 12L207 574Q209 579 203 579H87Q76 579 76 591L88 688Q89 693 92.5 696.5Q96 700 101 700H486Q491 700 494.0 696.5Q497 693 496 688Z"/>
    <path transform="translate(488.807 433) scale(0.0930213 -0.0670000)" d="M143 11 87 687V689Q87 700 99 700H224Q235 700 235 689L248 249Q248 245 250.5 245.0Q253 245 254 249L373 689Q376 700 387 700H508Q520 700 516 687L293 11Q290 0 279 0H154Q143 0 143 11Z"/>
    <path transform="translate(534.699 433) scale(0.0930213 -0.0670000)" d="M25 12 108 688Q109 693 112.5 696.5Q116 700 121 700H234Q245 700 245 688L162 12Q161 7 157.0 3.5Q153 0 148 0H35Q30 0 27.0 3.5Q24 7 25 12Z"/>
    <path transform="translate(557.243 433) scale(0.0930213 -0.0670000)" d="M29 148Q29 157 31 175L35 204Q36 209 39.5 212.5Q43 216 48 216H159Q170 216 170 204L167 182Q166 178 166 170Q166 144 179.0 128.5Q192 113 213 113Q239 113 257.5 134.5Q276 156 276 188Q276 214 259.0 234.0Q242 254 194 293Q154 325 129.0 350.5Q104 376 86.5 411.5Q69 447 69 493Q69 556 96.5 605.0Q124 654 172.5 681.0Q221 708 281 708Q358 708 403.5 663.5Q449 619 449 545Q449 536 447 516L444 492Q443 487 439.0 483.5Q435 480 430 480H319Q314 480 311.0 483.5Q308 487 309 492L312 519Q313 523 313 532Q313 557 300.5 572.0Q288 587 266 587Q240 587 222.5 565.5Q205 544 205 508Q205 484 221.5 462.5Q238 441 282 404Q332 362 357.5 336.5Q383 311 398.0 281.0Q413 251 413 212Q413 204 411 184Q400 96 341.0 44.0Q282 -8 197 -8Q120 -8 74.5 35.0Q29 78 29 148Z"/>
    <path transform="translate(599.135 433) scale(0.0930213 -0.0670000)" d="M25 12 108 688Q109 693 112.5 696.5Q116 700 121 700H234Q245 700 245 688L162 12Q161 7 157.0 3.5Q153 0 148 0H35Q30 0 27.0 3.5Q24 7 25 12Z"/>
    <path transform="translate(621.679 433) scale(0.0930213 -0.0670000)" d="M35 158Q35 168 37 190L76 510Q87 600 147.0 654.0Q207 708 296 708Q377 708 424.0 663.5Q471 619 471 542Q471 532 469 510L430 190Q419 100 358.5 46.0Q298 -8 209 -8Q128 -8 81.5 36.5Q35 81 35 158ZM292 184 333 516Q334 520 334 528Q334 555 320.0 571.0Q306 587 282 587Q255 587 236.5 567.5Q218 548 214 516L173 184Q172 180 172 172Q172 145 186.0 129.0Q200 113 223 113Q251 113 269.5 132.5Q288 152 292 184Z"/>
    <path transform="translate(666.082 433) scale(0.0930213 -0.0670000)" d="M398 700H511Q516 700 519.0 696.5Q522 693 521 688L438 12Q437 7 433.5 3.5Q430 0 425 0H297Q288 0 285 10L213 397Q212 400 209.5 399.5Q207 399 207 396L161 12Q160 7 156.0 3.5Q152 0 147 0H35Q30 0 27.0 3.5Q24 7 25 12L108 688Q109 693 112.5 696.5Q116 700 121 700H248Q257 700 259 690L333 303Q334 300 336.5 300.5Q339 301 339 304L385 688Q386 693 389.5 696.5Q393 700 398 700Z"/>
 </g>
</g>
</svg>
  );
}
