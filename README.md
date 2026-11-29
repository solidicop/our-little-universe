# Our Little Universe 💜

A mobile-first anniversary experience built with HTML, CSS, JavaScript, GitHub Pages and Supabase.

## Current build
- Mobile-first opening sequence: welcome → envelope → relationship code → galaxy.
- Romantic code: `05122025` (the separators are visual only).
- Six galaxy experiences are scaffolded. Personal content and the complete storybook are still to be added.
- Memories uses Supabase email/password authentication and persistent sessions.
- Private media is loaded from the `private-memories` bucket using signed URLs.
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
- 20–30 private photos and approximately 5 short videos.
- Soundtrack song list and audio files.
- Love-jar reasons.
- Real timeline milestones and photos.
- Full approved 24-chapter story, epilogue and chapter illustrations.
- Countdown for 5 December 2026 at midnight Beirut time, added only after testing.
