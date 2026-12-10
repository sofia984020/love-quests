# LoveQuests 2.0 development checklist

The development branch is `lovequests-2.0`. GitHub Pages production is outside this release. The earlier 2D game and its database data are outside this change.

## First living room slice

- [x] Verify the two original GLBs. Both have one Mixamo-named 65-joint skin, 52 weighted joints, three embedded PBR textures, and normalized weights on every vertex. Neither ships with motion clips.
- [x] Load the real textured characters with their original proportions and separate Babylon.js rigs. Fail visibly if either asset is missing or lacks a valid skin.
- [x] Add original skeletal idle, walk, run, seated, game-playing, waving, and synchronized two-character dance poses with blended transitions.
- [x] Add floor navigation around furniture, two separate sofa positions, clickable media furniture, an animated Atlantic TV channel and a playable on-screen paddle game.
- [x] Add a private asset loading path and a staged Supabase Storage policy backed by the existing two-player allowlist.
- [ ] Onboard the original GLBs to the selected storage and verify both authenticated downloads and three denied cases (signed out, unrelated account and an account removed from the allowlist).
- [ ] Inspect full-body poses, furniture alignment, shadows and texture quality on actual mobile hardware. Calibrate feet, seated hand placement and the character-to-seat transition. Both rigs blend into the seat pose while shifting back onto their own cushions.
- [ ] Profile and reduce GPU texture memory, including Ismail's three 4K maps, before release. Keep the supplied originals as source files.
- [ ] Add avatar-to-avatar avoidance and validate paths at all furniture and room boundaries.

## Remaining game systems

- [x] Add original skeletal cooking, eating and bed rest to the local room build.
- [ ] Add hugging and kissing. Calibrate hand placement, feet and bed transitions on both rigs.
- [x] Add switchable kitchen, bedroom, bathroom and balcony scenes with selectable furniture, navigation, meal preparation, sleep and seating.
- [ ] Replace block furniture with polished, textured models and add physical door transitions.
- [x] Add a procedural dark brown Persian cat with amber eyes, blinking, tail motion and a response to petting.
- [ ] Add articulated player petting, cat locomotion and persistent care.
- [ ] Build independently skinned clothing layers, mobile variants and securely earned wardrobe unlocks. The current GLBs have baked outfits.
- [ ] Add a roster binding one existing account to each character, private Realtime channels, authoritative partner interaction state, reconnect handling and persistent room and outfit state. The living room currently has local character selection.
- [ ] Integrate with the existing missions, messages, rewards, arcade and private features. Verify compatibility with both existing accounts on staging and do a pre-release backup before changing production.

## Checks

| Check | Result |
| --- | --- |
| Structural verification and image decoding | Sofia: 20,402 vertices, 9,750 triangles, 4K/2K/2K maps. Ismail: 21,924 vertices, 10,152 triangles, three 4K maps. All indexed vertices and joint weights passed. |
| Babylon.js 7.54.3 headless import | Both GLBs loaded as skinned meshes. Walking changed the knee quaternion and the seated hip heights matched the sofa target to within 2 cm. Texture pixels were verified separately. |
| Navigation | Direct route, furniture detour, blocked destination, room boundary and disconnected route passed. |
| Browser QA | Local Chromium at desktop and iPhone 13 emulated viewports loaded both textured assets and passed sit, TV, console input, stand-up, wave and paired-dance checks. Physical iOS Safari and hosted private asset delivery remain pending. |

For a local preview, place both originals in the Git-ignored `v2/assets/` and serve the repository over HTTP on localhost. Use `python v2/verify-glb.py v2/assets/sofia.glb v2/assets/ismail.glb` with Pillow installed to repeat the asset check. The remote preview uses the existing Supabase session and the private `lq-v2-avatars` bucket. The bucket expects object keys `v2/assets/sofia.glb` and `v2/assets/ismail.glb`. Use an administrator session to upload the originals after applying the migration in the intended environment.
