# Doch!

Four browser games for practising German: genders in München, cases in Köln, prepositions in Berlin and verb prefixes in Hamburg.

Open `index.html` in a browser to play. There is nothing to install or build.

## Files

The game has two looks with the same rules, words and records: pixel art and 3D. The 3D switch in the corner of the start screen changes between them, and `?look=3d` or `?look=pixel` in the link picks one. `DEFAULT` in `index.html` sets what new players see.

- `index.html`: the whole game and the pixel look, fonts included
- `js/`, `fonts/`: the 3D look, loaded only when it is chosen (`wood-kit.js` pieces and characters, `wood-stage.js` tools, one `wood-<city>.js` per city, `wood-cover.js` start screens and skies, `wood-world.js` shared data, `wood.js` drawing, `three.min.js` library)
- `credits.html`: sources and licences, linked from the start screen
- `licenses/`: font and library licences

## Licences

The noun list is adapted from [german-nouns](https://github.com/gambolputty/german-nouns) (German Wiktionary) and shared under CC BY-SA 4.0. The fonts use the SIL Open Font License. No licence is granted for the rest of the code and artwork.
