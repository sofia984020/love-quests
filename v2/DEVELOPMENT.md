# LoveQuests 2.0 development checklist

The development branch is `lovequests-2.0`. GitHub Pages production is outside this release. The earlier 2D game and its database data are outside this change.

## First living room slice

- [x] Verify the two original GLBs. Both have one Mixamo-named 65-joint skin, 52 weighted joints, three embedded PBR textures, and normalized weights on every vertex. Neither ships with motion clips.
- [x] Load the real textured characters with their original proportions and separate Babylon.js rigs. Fail visibly if either asset is missing or lacks a valid skin.
- [x] Add original skeletal idle, walk, run, seated, game-playing, waving, and synchronized two-character dance poses with blended transitions.
- [x] Add floor navigation around furniture, two separate sofa positions, clickable media furniture, an animated Atlantic TV channel and a playable on-screen paddle game.
- [x] Add a private asset loading path and a staged Supabase Storage policy backed by the existing two-player allowlist.
- [x] Confirm both original file sizes in the private Supabase bucket and confirm client write restrictions.
- [x] Move both GLBs to `v2/assets/` via the Storage API. Confirm original sizes, private bucket and row-level access for both approved identities, with no visibility for anonymous or unapproved identities.
- [ ] Sign in with both accounts and verify hosted signed downloads and avatar rendering end to end.
- [ ] Inspect full-body poses, furniture alignment, shadows and texture quality on actual mobile hardware. Calibrate feet, seated hand placement and the character-to-seat transition. Both rigs blend into the seat pose while shifting back onto their own cushions.
- [ ] Profile and reduce GPU texture memory, including Ismail's three 4K maps, before release. Keep the supplied originals as source files.
- [ ] Add avatar-to-avatar avoidance and validate paths at all furniture and room boundaries.

## Remaining game systems

- [x] Add original skeletal cooking, eating and bed rest to the local room build.
- [x] Add synchronized skeletal hug, forehead-kiss, slow-dance, hand-holding and sofa cuddle sequences in the living room.
- [x] Stage both performers 0.60 m apart for the paired dance and blend into synchronized steps.
- [ ] Refine hand and face contact, foot placement and bed transitions. Add kissing, carrying, swimming and driving.
- [x] Add switchable kitchen, bedroom, bathroom and balcony scenes with selectable furniture, navigation, meal preparation, sleep and seating.
- [x] Add rounded living room upholstery, textured oak and stone, a woven rug, architectural accents and the original Little World skyline in the windows and the existing Sofia and Ismail portraits in 3D frames.
- [ ] Replace remaining block furniture with polished, textured models and add physical door transitions, garden, pool, barbecue area and garage.
- [x] Add an automatic day/night cycle with daylight, sunset and night presets, moving sunlight and warm evening lamps.
- [x] Add three selectable kitchen recipes and an interactive coffee machine.
- [ ] Add paired meals, drink animations, movies, gifts, anniversaries and daily couple challenges.
- [x] Add a procedural dark brown Persian cat with amber eyes, blinking, tail motion and a response to petting.
- [ ] Add articulated player petting, cat locomotion and persistent care.
- [ ] Build independently skinned clothing layers, mobile variants and securely earned wardrobe unlocks. The current GLBs have baked outfits.
- [ ] Add a LoveCoins furniture shop and persistent placement, rotation, removal, finishes and decorations.
- [ ] Add date-night activities and a private memory album with in-home frames.
- [ ] Add the coastal world, beach, destinations, driving and passenger interactions.
- [ ] After the local simulation is tested, add a roster binding one existing account to each character, private Realtime channels, authoritative partner interaction state, reconnect handling and persistent room and outfit state. The living room currently has local character selection.
- [ ] Integrate with the existing missions, messages, rewards, arcade and private features. Verify compatibility with both existing accounts on staging and do a pre-release backup before changing production.

## Graphics compatibility

Babylon tries WebGL 2 first and can fall back to WebGL 1. The `?graphics=basic` option explicitly uses WebGL 1, decreases rendering resolution on high-density displays and uses lighter shadows. Browsers with no usable WebGL context display recovery instructions and a link to the original game.

## Checks

| Check | Result |
| --- | --- |
| Structural verification and image decoding | Sofia: 20,402 vertices, 9,750 triangles, 4K/2K/2K maps. Ismail: 21,924 vertices, 10,152 triangles, three 4K maps. All indexed vertices and joint weights passed. |
| Babylon.js 7.54.3 headless import | Both GLBs loaded as skinned meshes. Walking changed the knee quaternion and the seated hip heights matched the sofa target to within 2 cm. Texture pixels were verified separately. |
| Navigation | Direct route, furniture detour, blocked destination, room boundary and disconnected route passed. |
| Browser QA | Local Chromium at desktop and iPhone 13 emulated viewports loaded both textured assets and passed sit, TV, console input, stand-up, wave and paired-dance checks, including hand-holding and sofa cuddle controls. Physical iOS Safari and hosted private asset delivery remain pending. |

For a local preview, place both originals in the Git-ignored `v2/assets/` and serve the repository over HTTP on localhost. Use `python v2/verify-glb.py v2/assets/sofia.glb v2/assets/ismail.glb` with Pillow installed to repeat the asset check. The remote preview uses the existing Supabase session and the private `lq-v2-avatars` bucket. The bucket expects object keys `v2/assets/sofia.glb` and `v2/assets/ismail.glb`. Both originals are stored at those lowercase keys.

## Integrated 3D conversion review

- [x] Reviewed both branches and continued from Claude's embedded renderer. The staging entry remains the existing **Switch 2D / 3D** in Our Little World.
- [x] Replaced the living-room window plane and the bedroom and balcony backdrop crops with shared 3D waterfront geometry. Preserved the original portrait artwork and room palette.
- [x] Added six scanned living-room prop instances with 1K texture maps: sofa, coffee table, cushions, two planters and a console. Existing modeled television, trim, lighting and interactive furniture remain in place.
- [x] Routed contextual taps back to the existing game's activity area. The original save transaction still owns furniture purchasing and placement. Saved living-room sofa and coffee-table positions are reflected in 3D.
- [x] Confirmed that only the two approved Supabase identities can see all three private model objects. The integrated renderer signs assets using the existing game's client. The 3D Persian model is gated on saved adoption.
- [ ] Exercise actual hosted signed downloads with both users, the latest Sofia model and the private Persian cat. Browser tests here use local avatar files and a simulated signed-storage response.
- [ ] Accent-level polish for all rooms, complete the full furniture catalog with functional anchors, add 3D rotation/removal and reduce dependence on external CDN downloads.
- [ ] Finish Agadir Beach and Taghazout as full 3D environments. These rooms use the original 2D renderer in staging.
- [ ] Finish rigged wardrobe, vanity, cat animation and care, animation contact and foot placement, and validate real iPhone Safari.
- [ ] Make 3D the default and retire the separate home link after acceptance. Then implement real-time sync and run two-account regression testing.

## Purchased 3D furnishings

- The Cream ottoman, Velvet accent chair, Bookshelf and Vintage radio load detailed textured meshes when an existing saved placement is present. Placement, rotation and putting them away use the same revision-checked inventory save. The room updates walkable footprints when furniture moves.
- The two seats have a walk-up and sit interaction. The radio opens the original station controls. The bookshelf is decoration at this stage.
- Other catalog models still need their asset and interaction pass.

## Local play, camera controls and arcade rewards

- Paired activities use both local avatars. No partner connection is required.
- The embedded room has explicit zoom buttons and an expanded view that also works without native fullscreen.
- Purchasable furniture with supported models uses the original inventory transaction. Four additional items can be bought, placed, moved, rotated and stored in the production 3D view.
- The arcade rewards migration pays 100 Love Coins per completed round across all eight games. Existing awards are retained and round retries are idempotent.

## Camera and catalog follow-up

- The embedded room and standalone preview share accessible zoom controls. The embedded view also retains its expand toggle.
- All existing catalog names now have a 3D model, using licensed assets, reusable room furnishings or custom meshes. Purchased items use existing prices and saved placements. Agadir Beach and Taghazout still use the 2D renderer.
- Babylon NullEngine checks validate custom mesh geometry, rotation, visibility and removal of navigation obstacles. Control tests cover zoom in, zoom out and expand. Real iPhone Safari verification and action alignment for newly added furniture remain pending.

## Daily-life development checkpoint

- Character taps in the integrated home open anchored, compact menus with personal and partner choices. Added local conversation, laugh, compliment and blow-kiss clips and a bounded queue for finite partner activities.
- The arm rig derives separate elbow hinges from each imported wrist direction. The private Sofia and Ismail GLBs were checked for skeletons and skin weights. Both avatars retain their original meshes and proportions.
- Added separate lip and cheek kiss clips and per-avatar surface landmarks for bounded contact correction. Facial contact and foot planting still require animation polish before production release.
- The kitchen has clickable recipe entry points, two separate dining slots, visible place settings and hand utensils. Existing cooking challenges stay accessible from the stove. Added sink interactions and shared bed and balcony targets.
- Pending verification and development include fully seated bed and balcony alignment, extended household activities, gift and cat-care interactions, wardrobe/vanity geometry, higher-detail furniture and outdoor environments. Real-time multiplayer remains the final phase.

## 3D Home entry and furniture editing

- Open 3D Home and old 3D bookmarks use the authenticated Our Little World editor. The in-room toolbar opens the furniture catalog and offers a partner-menu shortcut.
- A placement ray resolves the room floor behind furniture and preserves the existing Love Coin and inventory transactions. Existing room selection and 2D outdoor locations remain supported.
- The kitchen now renders shaped porcelain, separate ingredients, pasta strands, and garnishes for two. The shared meal camera frames the table, and the side wall cuts away from exterior camera angles.
- Remaining work includes contact polish for couple poses, complete 3D outdoor scenes, and broader household activity and customization coverage.

## Sofia contact animation refinement

- Sofia's reach solver preserves the authored elbow bend plane and caps shoulder and elbow corrections. Both arms use the model's own segment lengths. Standing couple poses apply a small vertical correction using Sofia's toe bones.
- Rig checks covered unreachable hand targets, fixed arm lengths, and the existing sit alignment. Ismail's output matrices matched the previous solver exactly in eight sampled poses.
- The deployed Sofia GLB contains one skinned mesh, one primitive, and one shared material. A true wardrobe needs separate clothing meshes fitted to this bind pose, matching joint order and inverse bind matrices, plus a way to hide the baked clothing beneath each replacement. Artwork in the existing 2D wardrobe does not supply those meshes.
