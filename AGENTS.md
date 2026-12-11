<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep homepage boundary-color tracking in a lifecycle-cleaned hook with cached geometry and passive, frame-coalesced scrolling; only the active adjacent pair shares its solid background to avoid layout work and unrelated transitions.
- Recolor the quote signature through its original image alpha mask and the existing boundary hook, with fine opposing edges maintaining legibility during the light-to-dark ink crossover; preserve intrinsic image geometry.
- Keep testimonial animation isolated in its own component and lifecycle-cleaned hook; measure complete repeated groups with ResizeObserver and wrap pixel offsets so unequal cards loop seamlessly without changing data or surrounding sections.
- Render the complete testimonial set in a CSS-switched phone column while retaining the original paired columns on larger screens, so hiding a column never hides reviews from the phone loop.
- Keep package configuration, limits, and reference slot values in a browser-safe module; keep pointer/wheel listeners in a cleaned-up hook and builder selections in per-package React session state. Apply container-relative offsets only within the package stage so the reference's exact desktop W scales proportionally on small screens.
- Generate and download package quote PDFs in the browser before opening the existing WhatsApp handoff; do not email package quotes or claim a draft message was sent.
- Embed the quote PDF metallic background as high-quality JPEG, not PNG; a full-page gradient PNG is ~7 MB and would exceed the quote-request payload limit while text stays vector.
- Keep anonymous enquiry submission insert-only and validate form-shaped values in row security, because public booking must not expose stored enquiries.
- Define site-wide typography with CSS `@theme` tokens in `src/styles.css`; load remote font stylesheets from the root route head and attached fonts through local `@font-face` files, because Tailwind v4 cannot resolve remote CSS imports.
