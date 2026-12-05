# Align package cards with the uploaded reference

## Build
- Port the reference's exact three-slot values and transform formula into the React-rendered package cards: left `x:-150, y:10, rot:-16, scale:.86, z:2, origin:'top center'`; center `x:0, y:-10, rot:0, scale:1, z:3, origin:'center'`; right `x:150, y:10, rot:16, scale:.86, z:2, origin:'top center'`.
- Match the reference's `translate(-50%,-50%) translate(x,y) rotate(rot) scale(scale)` positioning and ensure each slot applies its own `transformOrigin`.
- Keep phone offsets proportional to the card-size ratio, retaining the exact ±150px desktop values and ±16° rotations without increasing them on smaller screens.
- Align swipe and horizontal trackpad gesture thresholds/direction with the reference while retaining the existing lifecycle-cleaned gesture hook and vertical-scroll protection.
- Match the reference's card and customize/gift presentation where it differs, while retaining Dilux's design tokens, configured package values, session behavior, and existing PDF download/WhatsApp quote flow. The HTML's send-success handler is only a placeholder and will not replace the live quote handoff.

## Verify
- Run package behavior tests and inspect the preview at phone and desktop sizes.
- Capture and share a screenshot of the updated package cards after verifying the result.

## Technical notes
- The sample is standalone HTML with a mutable `[left, center, right]` order and inline DOM styling. The app maps React cards from a fixed package list, computes their slot from a center index, and places transforms in CSS; the slot map and formula therefore need a direct React/CSS adaptation, not a verbatim script copy.