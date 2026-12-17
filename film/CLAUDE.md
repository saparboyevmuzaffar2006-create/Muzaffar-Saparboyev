# MUZAFFAR — ORZULAR VA STETOSKOP

5-minute 3D animated short about Muzaffar, a 20-year-old Uzbek medical student.
Comedy / student life / inspirational. 1920×1080, 16:9, 24 fps, Uzbek (Latin). No narrator.

## Pipeline (what is actually used, and why)

| Step | Tool | Where |
|---|---|---|
| 3D characters, sets, animation | Three.js (procedural geometry, PBR materials, soft shadows) | `src/` |
| Frame-accurate rendering | Headless Chromium (SwiftShader WebGL) → PNG frames → ffmpeg/x264 | `tools/render.mjs` |
| Voices | NeuronAI text-to-speech | `public/audio/<speaker>/` |
| Lip sync | Audio analysis of the real voice files → per-frame mouth open / wide / round | `tools/lipsync.py` → `src/audio/lipsync/*.json` |
| SFX + music | Synthesised from scratch with numpy (original, nothing to license) | `tools/sfx_music.py` |
| Mix | Cue sheet per scene, music ducked −9 dB under dialogue | `tools/mix.py`, `src/scenes/SceneXX/cues.json` |

Blender and Remotion are **not** used: Blender is not installed in this environment, and Remotion would only
wrap the same Chromium/Three.js render loop. Every frame is a pure function of time `t`, so any frame
or range can be re-rendered independently.

## Character consistency — MUZAFFAR (never change)

One asset: `src/characters/Muzaffar/Muzaffar.js`, used by every scene. Reference: `reference/muzaffar_reference.png`,
`reference/muzaffar_turnaround.png`, `reference/cast_sheet.png`.

- 20 years old, 175 cm, slim (58 kg)
- Short, dense, naturally **curly black hair** on top; **faded/short sides and nape** (painted into the scalp vertex colours)
- Dark-brown eyes, **thick dark eyebrows**, oval face, defined jaw, straight nose, natural lips
- Light-medium skin `#d9a27f`
- University outfit (`setOutfit('uni')`): white lab coat, black T-shirt, black trousers, white sneakers, black backpack, stethoscope, wristwatch (left wrist)
- Home outfit (`setOutfit('home')`): black T-shirt, dark trousers, socks
- Do not edit proportions, hair, face or palette per scene. If the model changes, re-render the character sheet and re-check every scene.

Facial rig (`setFace`): `blink, lid/lidL/lidR, wideEyes, browUp, browL, browR, browFurrow, open, wide, round, smile, gazeX, gazeY`.
Body rig (`setPose`): `spineX/Y/Z, neckX/Y/Z, headX/Y/Z, armL/armR [abduct, swing, twist], elbowL/R, wristL/R, fingersL/R, hipL/R, kneeL/R, ankleL/R, coatFlare`.

## Voice cast (NeuronAI stock voices, Uzbek)

| Character | Voice id | Notes |
|---|---|---|
| Muzaffar | `kamron` | exclusively his |
| Friend | `sardor` | young, energetic, playful |
| Professor | `akmal` | mature teacher / lecture voice |
| Female (only if needed) | `madina` | |

Generate one file per line, `format: mp3`, `language: uz`, `quality: high`. The download link host is
blocked in this sandbox; fetch the file with MCP `resources/read` on the `neuronai://speech/<id>` URI it returns
and copy it to `public/audio/<speaker>/sceneXX_<speaker>_NN.mp3`. Then run `python3 tools/lipsync.py`.

## Scenes

| # | Time | Title | Status |
|---|---|---|---|
| 01 | 00:00–00:35 | Tong (morning, alarm, "Yana besh daqiqa uxlasam…", "Voy! Bugun dars bor-ku!") | **done (preview)** |
| 02 | 00:35–01:10 | University rush (books fall, friend) | to do |
| 03 | 01:10–01:55 | Anatomy class (professor, heart question) | to do |
| 04 | 01:55–02:40 | Exam preparation at night (phone call) | to do |
| 05 | 02:40–03:30 | Medical content creation (computer, mic) | to do |
| 06 | 03:30–04:20 | Big dreams (corridor) | to do |
| 07 | 04:20–05:00 | Final (looks into camera, end title) | to do |

### Dialogue and audio files still to generate

```
scene02_friend_01.mp3      sardor   Muzaffar, kitoblaring qani?
scene02_muzaffar_01.mp3    kamron   Men bilim olishga ketyapman, bilimlarim esa uyda qolibdi!
scene03_professor_01.mp3   akmal    Muzaffar, yurakning asosiy vazifasi nima?
scene03_muzaffar_01.mp3    kamron   Qonni butun organizm bo‘ylab haydash.
scene03_professor_02.mp3   akmal    Juda yaxshi. Unda yurak to‘xtasa nima bo‘ladi?
scene03_muzaffar_02.mp3    kamron   Dars ham tugaydi, ustoz!
scene03_professor_03.mp3   akmal    Hazilingiz yaxshi, endi bilimingiz ham shunday yaxshi bo‘lsin.
scene04_friend_01.mp3      sardor   Nima qilyapsan?
scene04_muzaffar_01.mp3    kamron   Hozir organizmning barcha tizimlarini o‘rganyapman.
scene04_friend_02.mp3      sardor   O‘zingning uyqu tiziming-chi?
scene04_muzaffar_02.mp3    kamron   U allaqachon ishdan chiqqan!
scene05_muzaffar_01.mp3    kamron   Nega murakkab tibbiy mavzularni oddiy va tushunarli videolarda tushuntirmaslik kerak?
scene05_friend_01.mp3      sardor   Yana yangi loyiha boshlayapsanmi?
scene05_muzaffar_02.mp3    kamron   Ha! Bu safar shunchaki o‘qimaymiz, o‘rgatamiz ham!
scene06_muzaffar_01.mp3    kamron   Hali oldinda juda ko‘p ishlar bor…
scene06_muzaffar_02.mp3    kamron   Lekin hammasi bugundan boshlanadi.
scene07_muzaffar_01.mp3    kamron   Men hali yo‘lning boshidaman. Bu esa mening hikoyamning boshlanishi!
```

## Commands

```bash
cd film
npm install                                   # three.js
python3 tools/sfx_music.py                    # synthesise SFX + music
python3 tools/lipsync.py                      # lip-sync data from every dialogue mp3
python3 tools/mix.py Scene01                  # -> out/Scene01_mix.wav
node tools/render.mjs scenes/Scene01/Scene01 --out out/Scene01_video.mp4          # full scene, 1080p24
node tools/render.mjs scenes/Scene01/Scene01 --stills 2,13,26 --w 960 --h 540     # quick check stills
node tools/render.mjs characters/preview --stills 0,1.5 --outdir out/preview       # character sheet
ffmpeg -i out/Scene01_video.mp4 -i out/Scene01_mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/Scene01.mp4
```

Final film filename: `MUZAFFAR_ORZULAR_VA_STETOSKOP.mp4`.

## Quality checklist before any render

- Character identity and outfit match the reference sheet (render `characters/preview`).
- Scene duration equals its slot; cue-sheet times line up with the animation (footsteps use `STEP = 0.32 s`).
- Dialogue text matches the script exactly; each line uses its character's voice.
- Lip sync: mouth closed in silences, opening on syllables (check `tools/lipsync.py` output and stills during lines).
- Dialogue at least 15 dB above background while speaking (`tools/mix.py` prints this).
- Subtitles match the dialogue.
