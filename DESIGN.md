# Cricket Diary — Design Rules

Learned from Pinterest/Figma community patterns, Letterboxd, Untappd, Strava, Duolingo, and standard layout/typography rules. Applied to the landing page; every future screen follows this.

## Rules
1. **One dominant element per view.** Hero = headline + phone. Nothing else competes. Hierarchy budget: size → weight → space → colour, in that order.
2. **8pt spacing scale only** (4/8/12/16/24/32/48/64/96). Inside a group < between groups < between sections (Gestalt proximity).
3. **Type scale, few sizes.** Display serif (Fraunces) for emotion, Inter for UI. Body ≥16px, line-height 1.5–1.6, measure ≤65ch. Headline tight leading (1.02), letter-spacing −0.02em.
4. **One accent colour.** Deep green ink `#0A2E23` on warm paper `#FAF6EE`; amber `#E9A13B` only for stars, primary CTA, and the one number that matters. No gradients, no rainbow.
5. **Whitespace is a budget line.** Generous section padding (96px desktop / 64px mobile). If it feels empty, it is probably right.
6. **No emoji as icons.** Typographic marks (★, numerals, rules/lines) and real product UI instead. Emoji spam = amateur.
7. **Show the product, not stock.** Phone mock with real diary UI: match rows, stars, streak, Wrapped card. Letterboxd lesson: the diary itself is the visual identity.
8. **Mobile-first, re-proportioned not shrunk.** Single column, 20px margins, headline 40px, touch targets ≥48px, one primary action per view.
9. **Contrast:** body text ≥4.5:1 (WCAG). Muted text still readable, never light-grey-on-cream decoration.
10. **Micro-interaction = reward.** Rating tap → star pop, label change, community-average comparison bar, badge. Feedback loop: action → result → next step (Duolingo/Strava). Progress visible, mastery expressed, badges only for real milestones.
11. **Alignment:** everything shares an edge. Container 1200px, consistent gutters.
12. **Honesty in design:** no fake user counts, no fake testimonials. Validation state stated plainly.

## Anti-patterns removed from v1
Emoji feature cards, six competing cards, dark-green-everything, gold text on green everywhere, bottom nav duplicating CTA, generic shadow cards.
