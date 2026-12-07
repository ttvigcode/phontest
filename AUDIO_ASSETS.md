# Recorded pronunciation audio

This repository includes 525 WAV assets: 105 words spoken by Fola, Daro, Sola,
Cruz, and Milo. Audio is 48 kHz, 16-bit mono.

The authoritative lookup is `public/audio/manifest.json`, served by Vite at
`/audio/manifest.json`. Each word entry has its exact label and a `files` map
keyed by voice. For example, Peek + Fola maps to `/audio/fola/peek.wav`.
The word "Who'd" maps to the filename `whod.wav`.

Load the manifest and select the exact word and voice:

```js
const manifest = await fetch('/audio/manifest.json').then(r => r.json());
const normalizeWord = text => text.trim().replace(/[‘’]/g, "'").toLowerCase();
const entry = manifest.words.find(item => normalizeWord(item.word) === normalizeWord(word));
const url = entry?.files[voice];
if (!url) throw new Error(`No recording for ${word} / ${voice}`);
await new Audio(url).play();
```

Use the manifest's exact mapping rather than inferring filenames or transcribing
audio. Different minimal-pair words have separate entries. Original words have
order 1–90; additional distractors have order 91–105.

Run `node verify_audio_assets.mjs` to validate all 105 word entries, five voice
maps, and 525 unique WAV files. Vite includes `public/audio` in built output.

This change adds the audio database and lookup only. The current task components
still need to be connected to this database in AI Studio; their existing playback
logic is unchanged. Some practice words and alternative responses in the task
may require additional recordings; a missing map entry must not be silently
substituted with another word or voice.
