# Images and video

Thirty-three assets were generated with Higgsfield on 8 December 2026 for the public website and the services pages. All homes shown are modern (white plaster, charcoal roofs, black frames, oak and light tiles), the style of Midstream today. No estate entrances or gates are shown. The images set the mood only: they are not real customers, contractors, jobs or homes, and must be replaced by real photographs as soon as a shoot is done. See `DESIGN.md` section 6.

## Owner: put the files in the repository once

The coding agent cannot reach Higgsfield. Download each file from your Higgsfield library (search by the job ID) and save it under `public/media/` with the exact file name below, then commit. Also upload each service image as the main product image of the matching product in Shopify. 

### Home page scroll film

| File name | Used for | Higgsfield job ID | Alt text |
| --- | --- | --- | --- |
| `film-1-hook.png` | Film scene 0, the hook: first screen, before any scroll | 061e2a70-afbc-47f0-a449-fa8ecd3e8917 | A woman in her kitchen at dawn, phone in hand, looking at water spreading across the floor |
| `film-2-message.png` | Film scene 1, "One message." (also the photo in the chat bubble and the "before" photo) | e8c04031-b4e4-4556-8451-a2e120542e1e | A hand photographing water dripping from a kitchen ceiling light into a glass bowl |
| `step-2-arrive.png` | Film scene 2, "Cleared." | 72f0c470-aec8-4c59-a24f-8e4ea2dc1b27 | A technician lifting a toolbox from a bakkie in the driveway of a modern home |
| `services/plumbing-geysers.png` | Film scene 3, "Fixed." (also the "after" photo) | 2dbd0868-a5a0-4173-bc5e-f46ba7baadf9 | A plumber's hands replacing a valve on a geyser in a roof space |
| `film-5-done.png` | Film scene 4, "Done." | 491ffd17-4958-4cbc-b444-e29bc9ce093f | The same woman later that morning, dry kitchen, coffee in hand, smiling at her phone |

**Video, later.** Each scene can play a short silent clip over its still: save it as `public/media/film/<key>.mp4` (and optionally `.webm`), where `<key>` is `hook`, `message`, `cleared`, `fixed` or `done`. Keep each under 1.5 MB, no sound, 4 to 6 seconds, 1280 px wide. The still stays as the poster and for slow connections.

### How it works page

| File name | Used for | Higgsfield job ID | Alt text |
| --- | --- | --- | --- |
| `step-1-report.png` | Step 1 | b8e0f7cd-92ff-467e-b3c6-bc8e9c0f4248 | Someone photographing a dripping kitchen tap with a phone |
| `step-2-arrive.png` | Step 2 | 72f0c470-aec8-4c59-a24f-8e4ea2dc1b27 | A technician lifting a toolbox from a bakkie in the driveway of a modern home |
| `step-3-work.png` | Step 3 | 9fbf9bf5-e246-4d6f-9936-94718ae90371 | A technician testing a sliding-gate motor with a multimeter |
| `step-4-done.png` | Step 4 | 4e4a14ee-a3d8-44a3-bc0c-5f7af92a1c3c | A tidy kitchen with a new tap in late afternoon sun |
| `home-exterior.png` | Fallback photo for a service with no photo | dff4133f-10e8-4113-a2e2-e35ebe92d26f | A double-storey modern farmhouse home with a charcoal roof and stone feature at sunset |

`hero.png` (efd7be5c) and `hero-loop.mp4` (67556d45) are no longer used on the home page.

### Services and products (`public/media/services/`)

One image per service line or product group. Products that share an image are listed together. The services pages use the Shopify product image first and fall back to these files.

| File name | Used for | Higgsfield job ID | Alt text |
| --- | --- | --- | --- |
| `services/plumbing-geysers.png` | Plumbing and geysers | 2dbd0868-a5a0-4173-bc5e-f46ba7baadf9 | A plumber's hands replacing a valve on a geyser in a roof space |
| `services/electrical.png` | Electrical | 41422917-59b6-45c9-8c4d-85d3fb171c14 | An electrician testing a distribution board with a multimeter |
| `services/compliance-certificates.png` | Compliance certificates | 081b5b26-88b1-41f6-af71-d66ef6b29111 | An inspector with a checklist testing a distribution board |
| `services/handyman.png` | Handyman | b875230d-72ef-4b03-acd4-5ac0d184824b | Hands fitting a black lever handle to an oak door |
| `services/roof-gutters.png` | Roof, gutters and waterproofing; storm-ready pack | 533d0435-7382-4e19-82c4-81f443065588 | A roofer clearing a gutter on a charcoal metal roof under a storm sky |
| `services/painting.png` | Painting | 1231e765-f108-4901-9628-05c1492b75f7 | A painter rolling white paint onto a living-room wall |
| `services/gate-garage-motors.png` | Gate and garage motors | 17156b81-b2b3-4478-95ec-64c799b5d940 | A technician servicing a sliding-gate motor beside a slatted gate |
| `services/pool-equipment.png` | Pool equipment | b7de54f2-dc96-4b6b-8d15-9182a3380ffc | A technician opening a pool pump beside a modern pool |
| `services/solar.png` | Solar, inverters and batteries; power health check | 0f38d51f-7d9f-4f68-b357-94c7ed66084d | A technician cleaning solar panels on a charcoal roof |
| `services/air-conditioning.png` | Air conditioning | 3b86e58b-6e01-44e7-b4fd-bfdb367fd530 | Service gauges connected to an air-conditioner outdoor unit |
| `services/water.png` | Water: irrigation, pumps and backup tanks; water security pack | 881e1ce0-e126-422b-a7e5-63e1fdd5b9f3 | A technician connecting a pump to a green backup water tank |
| `services/appliances.png` | Appliances | e2a37e32-ddd6-46b3-817e-798ccccb6d17 | A technician opening the back of a dishwasher |
| `services/child-safe.png` | Child-safe home check and fit-out; nursery set-up | 087c3692-fe6f-447d-b974-460a581cfe56 | Hands fitting a child-safety latch inside a kitchen cupboard |
| `services/study-corner.png` | Study corner | 037c7986-0544-4a3d-932a-40d05eb6fc06 | A built-in oak study desk with shelves and a lamp |
| `services/play-equipment.png` | Play equipment install and yearly check | c7dae6a5-d81c-48ec-823b-7f25fe26fd2d | A technician tightening a bolt on a wooden jungle gym |
| `services/junior-fixers.png` | Junior Fixers | aa8d79bf-47ef-4e05-a447-b5e994882503 | Children's hands learning to use a screwdriver on a tap practice board |
| `services/workshops.png` | Homeowner workshops; home staff safety training | 821170ae-0011-4de2-83df-ebabde31e4c3 | Residents at a solar and battery workshop in a clubhouse |
| `services/home-manual.png` | Home manual; home report; family emergency plan | 572b612f-6dcd-4e53-b3c4-23ca42788d6d | An open home manual on a kitchen island with keys and a gate remote |
| `services/holiday-watch.png` | Holiday home watch | e9d71f3c-a00c-4aee-a02d-b80e0043beed | A phone photographing a pool at an empty home |
| `services/move-in.png` | Move-in pack; pre-sale pack; tenant changeover; welcome visit | 4f69c100-2ae3-49a1-9c0b-126c26037d4f | New keys and a snag list placed on a kitchen island on moving day |
| `services/ageing-in-place.png` | Ageing-in-place pack | a56b26c0-4cb7-4da0-b2f7-1e3ad7a79507 | A technician securing a grab rail beside a walk-in shower |
| `services/standard-designs.png` | Standard designs and managed alterations | 8b42eef0-ec0c-4273-bddf-3d63dcefd183 | A new covered patio on a modern farmhouse home at golden hour |
| `services/design-consult.png` | Design consult with an architect; plans and approval | 2e6eac29-e89d-4a13-a50b-529d18325808 | An architect sketching a patio extension over house plans |

## Agent: preparing the files

- Do not generate, edit or replace these images.
- Let `next/image` produce AVIF and WebP at the sizes the layout needs. Preload `hero.png` only.
- Convert `hero-loop.mp4` to a web version: H.264 MP4 and VP9 WebM, 1280px wide, no audio track, under 2.5 MB each, with `ffmpeg`. Keep the original out of `public/`.
- Use the alt text in the table. The hero video is decorative (`aria-hidden`); the hero photograph behind it carries the alt text.
- If a file is missing, use the placeholder block from `DESIGN.md` section 6 and say which file is missing in the pull request.
- On a services page, choose the image by the product's handle or trade; if none matches, use `home-exterior.png`.

## Not used

Rejected drafts (less realistic, off-style, or showing estate entrances): b30d6c27, 9080ae73, 0a61a48a, fd5738a9, 9c929271, f348109a, 529f46be, 015df64a, video 96d9af1b, 47cd6576, 7da26779, a0ec6acd, 8dde402e.

## New service photos (9 December 2026)

Generated with Higgsfield (GPT Image 2.6, medium quality, 3:2) for the products added from the
Midstream market research. The coding agent cannot reach Higgsfield's image host, so download
each one from your Higgsfield library (search by job ID), save it under `public/media/` with the
exact file name below and commit. The site switches to the new photo automatically: until the
file is there, each product keeps the stand-in photo named in `content/catalogue.ts`
(`photo` is the new file, `image` the stand-in).

| File name | Used for | Higgsfield job ID | Alt text |
| --- | --- | --- | --- |
| `services/tv-backlight.png` | Cinema Glow, Cinema Glow Pro | 241b4596-3002-4523-8b42-90b00503db35 | A living room at dusk with a soft amber glow behind a wall-mounted TV |
| `services/bin-clean.png` | Bin deep clean, both bin plans | 5ec910ae-d90d-4953-a1b1-5f77a6b95be6 | A worker pressure-washing a wheelie bin at the kerb of an estate home |
| `services/braai.png` | Braai revive, Braai restore | 1458cbf8-6373-45d4-9ef7-9ce4d98248d2 | A built-in brick braai being painted with black heat-resistant paint |
| `services/garage-door.png` | Garage door tune-up, rollers, springs, garage door plan | be60af2b-4494-4112-8d89-5001330cd764 | A technician lubricating the track of a sectional garage door |
| `services/garden-lights.png` | Garden Glow | 7d8aba0f-e54e-451a-96ac-1d8c2b55b31f | Warm path lights along a garden path at dusk |
| `services/family-calendar.png` | Family command centre | d5e47a43-82b9-4154-93b1-d8cf9fdcb25d | A mother and daughter pointing at a family calendar screen in the kitchen |

The two how-it-works photos above (`step-1-report.png`, `step-4-done.png`) are wired the same
way: they replace the film stand-ins as soon as the files are added.

### Still to make (about 1 credit each)

Same style as the rest: a modern Midstream home, white plaster, charcoal roof, black window frames,
natural light, no text or logos. Add the file, then set `photo` on the products listed.

| File name | For | What it shows |
| --- | --- | --- |
| `services/kitchen-strip-lights.png` | Under-cabinet and cove lighting | Warm LED strips glowing under kitchen cabinets in the evening |
| `services/led-downlights.png` | Six old lights swapped for LED | An electrician fitting a slim LED downlight in a ceiling |
| `services/security-light.png` | Motion security light | A motion light above a garage door at night |
| `services/water-filter.png` | Both water filters, filter plan | A plumber fitting a three-stage filter on the main water line |
| `services/smart-geyser.png` | Smart geyser controller | A smart controller beside a geyser, with a phone showing a schedule |
| `services/roof-wash.png` | Roof wash | A cleaner washing a tiled roof with a soft-wash pole |
| `services/kids-room.png` | Growing-up room refresh, Homework Corner | A bright child's room with a desk lamp, shelving and blinds |

## Home page scroll film (9 December 2026)

The home hero scrubs an image sequence as you scroll (Cinematic Scroll kit, `components/cinematic-hero`).
`public/hero/frames/` (164 WebP frames, 8.6 MB, loaded a few at a time) and `public/hero/poster.webp`
are built by `python3 scripts/hero-frames/build.py` from the film stills above and the geyser clip
`public/media/film/fixed.mp4` (Higgsfield video 67556d45-fea2-4bef-96fa-f80e645f2e65; a second take
is kept as `fixed-alt.mp4`). Re-run the script after replacing any still or clip; it also rewrites
`public/hero/manifest.json`, whose scene spans set the headline timings in `content/site.ts`
(`heroFilm`). Clips made later for the other scenes can replace their stills in the script.
