# Optional sound effects

The engine looks for `paper.wav`, `pop.wav`, `thud.wav`, and `whoosh.wav` here. Missing files are reported as warnings and skipped, so a render does not fail because an optional effect is absent.

Generate quiet synthetic placeholders with FFmpeg using `npm run sfx:generate`, or place your own cleared WAV files with those names in this directory. The supplied generator uses FFmpeg's `lavfi` sine source and needs no downloaded assets.
