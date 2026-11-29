# A name written in abbreviation is now read as the name, and says so

- **date:** 2026-11-29
- **repo:** open-materia-medica
- **version:** 1.3.0 (stacked on the open #11, which carries the hyphen re-read)
- **kind:** behaviour change (search)

## What changed

The 2026-11-22 correction fixes a **word** typed one or two letters wrong, and the
2026-11-27 change reads a **hyphen** typed where the name has a space. Neither can
reach the other way a materia medica is written: **abbreviated, with a full stop
after each part.**

A full stop after a word is punctuation, not a letter. `lyc.` is Lycopodium and
`amm. carb.` is Ammonium carbonicum — but the literal token `lyc.` is a word the
corpus never uses, so the strict pass found nothing, the hyphen retry found
nothing, and the reader was told no remedy matches. Worse, `amm. carb.` offered
**Carbo animalis**, because `carb.` is one edit from `carbo`.

Measured on the 344-remedy index, before this change:

| query | before | after |
|---|---|---|
| `lyc.` | nothing at all | Lycopodium clavatum |
| `amm. carb.` | nothing, and "Did you mean Carbo animalis?" | Ammonium carbonicum |
| `calc. carb.` | nothing, and the same wrong suggestion | Calcarea carbonica |
| `bell.` | nothing at all | Belladonna, Bellis perennis |
| `bry.` | nothing at all | Bryonia alba |
| `puls.` | nothing at all | Pulsatilla nigricans |
| `mag phos.` | nothing at all | Magnesia phosphorica |
| `sulph.` | nothing at all | Sulphur, then Sulphur iodatum |
| `kali carb.` | 11 **partial** hits, every remedy containing "kali" | K carbonicum, answered strictly |

1. **The literal reading is tried first and always wins.** The pass runs only when
   the literal reading and the hyphen retry both found nothing.
2. **Each word must be the START of the name's word in the same position.**
   `amm. carb.` → `Ammonium carbonicum`, `lyc.` → `Lycopodium clavatum`. A prefix
   found *anywhere* in the name is refused: it is the sloppy version, and it would
   answer `carb.` with Carbo animalis, Carbo vegetabilis, Calcarea carbonica and
   every other carbonate at once.
3. **When several names start that way, all of them are shown**, shortest name
   first, because the shorter name is the closer reading of the abbreviation:
   `sulph.` answers Sulphur, not Sulphur iodatum; `calc.` answers the three
   Calcarea remedies.
4. **A full stop on an ordinary sentence is punctuation too.** If no name reads
   that way, the same words without their stops are searched the ordinary way, so
   `burning skin.` is still the query `burning skin`.
5. **The answer says so.** `readAs` now carries either the name it read
   (`Read “lyc.” as “Lycopodium clavatum”`), the prefix it read
   (`Read “calc.” as “names starting calc”`), or the words without their stops
   (`Read “kali carb.” as “kali carb”`).

## What it deliberately still does not do

- **It does not guess between names.** Two or more names that start the same way
  are all returned; nothing is picked for the reader.
- **It refuses a one- or two-letter abbreviation.** `a.` would match half the
  corpus, so it is answered by the ordinary engine and never as a name prefix.
- **It does not rewrite a hyphen that is part of a name.** `x-ray` still finds
  X-Ray, literally, and `nat-mur` is still read by the hyphen retry first.
- **It invents nothing.** `zzz. qqq.` still answers nothing and suggests nothing.
- **It does not fix the corpus's own spelling of Kali as `K`.** `kali carb.` is
  therefore read by the words-without-stops rule rather than by name prefix, and
  it returns K carbonicum plus one neighbour that contains both words. That is
  recorded here rather than papered over: the honest fix is a corpus rename, not a
  cleverer matcher.

## The proof

- `node tools/test-search.js` — **144 assertions** (was 116), including: every row
  of the table above; `carb.` returns the two Carbo remedies and NOT the
  carbonates (the positional rule); `sulph.` offers Sulphur first; `calc.` returns
  the three Calcarea remedies; `a.` is refused; `x-ray` and `nat-mur` keep their
  earlier readings; a synthetic `burning skin.` proves the full stop is read as
  punctuation.
- `python3 tools/mutate_search.py` — **21 of 21 mutations red** (was 14), the
  seven new ones being: the pass never runs; a full stop is not stripped; an
  abbreviation matches anywhere in the name; a one-letter abbreviation is
  expanded; an abbreviated answer does not say how it was read; the full stop is
  never retried as a word break; the closest name is not offered first.
- `python3 tools/check_content.py` — corpus consistent, 344 portraits.

© 2026 Dr. Sohil Momin, BHMS. All rights reserved in the original work.
