# Our Little Universe 💜

A mobile-first anniversary experience built with HTML, CSS, JavaScript, GitHub Pages and Supabase.

## Current build
- Mobile-first opening sequence: welcome → envelope → relationship code → galaxy.
- Romantic code: `05122025` (the separators are visual only).
- Six galaxy experiences are scaffolded. Personal content and the complete storybook are still to be added.
- Memories now includes a mobile-first floating scrapbook with 25 sample placeholder cards, touch dragging, a Polaroid viewer, swipe navigation, and video-style placeholders.
- Memories uses Supabase email/password authentication and persistent sessions.
- If files are later added to the private `private-memories` bucket, the scrapbook can display supported images and videos using signed URLs.
- Placeholder captions and dates are temporary; real captions and dates can be added when personal media is prepared.
- No countdown is included in this development build. It will be added during final launch preparation.

## Publish with GitHub Pages
1. Upload the contents of this folder to the root of your GitHub repository (not the ZIP file and not an extra nested folder).
2. In repository Settings → Pages, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
3. Wait for GitHub Pages to finish deploying.

## Supabase
The frontend uses the project's publishable key in `js/config.js`. A publishable key is intended for browser use; never place a `service_role` or secret key in this repository.

The `private-memories` bucket must remain private. The current project setup uses RLS policies to restrict viewing to the two authorized accounts and file management to the owner account.

## Important before uploading personal media
- Test login with both accounts.
- Test that her account can view but cannot upload/update/delete.
- Test that a logged-out visitor cannot access private media.
- Upload only to the `private-memories` bucket.
- Use optimized images and short compressed videos.

## Still to be added
- The final romantic welcome message and personal letter text.
- Replace the 25 scrapbook placeholders with 20–30 private photos and approximately 5 short videos.
- Soundtrack song list and audio files.
- Love-jar reasons.
- Real timeline milestones and photos.
- Full approved 24-chapter story, epilogue and chapter illustrations.
- Countdown for 5 December 2026 at midnight Beirut time, added only after testing.


## Build 03 — Polaroid viewer fix
- Fixed the experience-screen entrance animation so it does not trap the fixed photo viewer inside the scrolling screen.
- Raised the Polaroid content above the viewer backdrop.
- No changes to Supabase configuration, authentication, storage policies, or the scrapbook data flow.
