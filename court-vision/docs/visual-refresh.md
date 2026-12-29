# Court Vision visual refinement — December 29, 2026

## Founder feedback

The initial scroll basketball looked like clip art and followed scroll input too abruptly. Jake requested a more realistic, smooth ball, retaining only bounce and whiteboard-marker audio for now, and extending the homepage visual identity to every other page.

## Preview

- Original AI-generated unbranded basketball artwork with textured leather, curved seams and shaded spherical form, optimized as a transparent 256px WebP. No athlete photo, team logo or licensed third-party footage.
- The scroll animation uses frame-rate-independent damping, stable untransformed feature anchors measured on layout changes, parabolic travel, roll and momentary landing squash. The browser writes transforms only to the ball overlay and hero; resize events recalculate positions without triggering audio. A bounce cue occurs on a visible rendered landing, not every scroll tick. Reduced-motion preferences are still respected.
- The only bundled and playable sound effects are the approved CC0 hardwood ball bounce and dry-erase marker. The rejected-for-now selection and finish effects remain recoverable from the prior production commit; they are removed from triggers and the candidate's public sound assets.
- Interior Players directory, player profiles, Rankings, Compare, Starting Five and the Simulator placeholder use the shared charcoal/cream/gold palette, Oswald headings, consistent CV navigation, depth and subtle card treatments. All scores, data, biographies, criteria, positions, links, filters and controls remain intact. This is not the final collectible player-card overhaul or a new simulator.

The preview requires founder approval before production publication.
