# Richard Wang · Engineering portfolio

[Open the portfolio](https://richard202019wang.github.io/Personal-CV/) · [Download the résumé](https://richard202019wang.github.io/Personal-CV/resume.pdf)

![Richard Wang — Backend systems, developer tools and applied AI](assets/preview.png)

The site presents my work on Memora, student response prediction, TFClub and part-of-speech tagging. Expand the Memora comparison to see how I chose a local reader for a 16 GB laptop.

## Run locally

Open `index.html` or serve the repository from the project root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000). GitHub Pages publishes the root of `main`. The site has no build step, third-party scripts, analytics or network calls to an AI model.

## Maintain

- Update the experience and project text in `index.html` and the public `resume.pdf` together.
- `site.js` handles theme, navigation, screenshots and copying the contact email. `figure.js` projects parametric curves onto canvas. Drag to rotate, change the curve with the arrows or pause motion. Reduced motion is respected.
- Keep [Memora evaluation results](https://github.com/Richard202019Wang/Memora/blob/main/docs/evaluation/README.md) scoped to evidence selection from fixed candidates.
- Check keyboard navigation, the mobile menu, themes, the screenshot viewer and the PDF link before publishing.

DM Sans is [bundled under the SIL Open Font License](assets/dm-sans-license.txt). The Memora screenshots use a fictional notebook and [credited photography](assets/credits.txt).
