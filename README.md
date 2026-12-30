# Greatness

A book of people who changed how the rest of us think. Each one gets two facing pages: the life on the left, a drawn portrait on the right. Scroll, and the essay follows, with a working plate beside every chapter.

| | |
|---|---|
| <img src="assets/portraits/thomas-bayes.svg" width="300" alt="Engraved portrait of Thomas Bayes"> | <img src="assets/portraits/roger-penrose.svg" width="300" alt="Engraved portrait of Roger Penrose"> |
| [Thomas Bayes](thomas-bayes/index.html), who worked out how to change your mind | [Roger Penrose](roger-penrose/index.html), who draws what cannot be seen |

Open `index.html` in a browser. There is nothing to install or build.

## What stays, and what changes

| | Set in | Changes with |
|---|---|---|
| Layout, body type, the way portraits are drawn | `assets/book.css`, `studio/engraver.py` | Nothing |
| Frame, rules and lettering | `nations/britain.css` | The country, and the period within it |
| Page colour, second colour, border | The `<style>` at the top of the person's page | The person |

Britain has the thick-and-thin frame printers call an Oxford rule. Within it, Bayes has Caslon lettering, printer's flowers and Georgian verditer. Penrose has lettering in the London Underground tradition, paperback blue, and a border of his own tiles that never repeats.

## Editing

The words are plain HTML in `thomas-bayes/index.html` and `roger-penrose/index.html`. The working plates are the small `.js` files beside them.

## Adding someone

1. Copy a person's folder and rewrite its `index.html`.
2. Choose the three colours and the border in its `<style>`.
3. For a new country, add `nations/<country>.css`, scoped to a class of that name, and put the class on `<html>`. `britain.css` is the pattern to follow.
4. Draw the portrait (below).
5. Add an `<li>` to `index.html`, and point the last page's "Next" at them.

## Drawing a portrait

Portraits are ink lines on toned paper, heightened with white. No photograph is filtered or traced. Measure the proportions from a reference picture, place the forms of the face by hand in a short script, and the engraver cuts lines over them. Light always comes from the upper left.

```bash
pip install numpy scipy pillow scikit-image shapely
cd studio
python3 bayes.py /tmp        # writes the SVG, and a proof to look at in /tmp
```

Start from `bayes.py` or `penrose.py`. Set the silhouettes first, then the shadows, then the eyes, and look at the proof often. `ornaments.py` makes the borders and `plates.py` the two engraved diagrams.

## House rules for the writing

- Say what is not known. Bayes's portrait may not be Bayes, and the page says so.
- Check every date against a source, and link the original work.
- Give the person's real idea, in a form the reader can try.

The typefaces are Libre Caslon and Hammersmith One, under the SIL Open Font License (`assets/fonts`).
