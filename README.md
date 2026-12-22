# Canyang (Richard) Wang · Software development

[Portfolio](https://richard202019wang.github.io/Personal-CV/) · [Résumé](https://richard202019wang.github.io/Personal-CV/resume.pdf)

![Richard Wang’s portfolio with the Toronto skyline at sunset](assets/preview.png)

The site opens with my work at Geotab and Alphawave Semi. Three projects show how `workflow-bq-smart` chooses BigQuery tables, how Memora verifies citations, shares imports between workers, traces latency and recovers from failed upgrades, and how I checked the fit of regression models for Canadian COVID-19 data.

## Local preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000). The site serves its own fonts and images. It has no build step or analytics.

## Maintaining the site

- Keep the résumé, profile README and work history consistent. Test the local PDF download when replacing `resume.pdf`.
- Test Ctrl/⌘ K, the mobile menu, both themes, the screenshot viewer and the citation comparison. The button under the skyline switches between the photograph and an illustrated night view. With reduced motion, the transition is immediate.
- The COVID-19 plot shows the [training and test split](https://github.com/Richard202019Wang/Reasearch-on-factors-influence-new-death-by-Covid-19-using-multiple-linear-regression-model/blob/main/final%20part3.Rmd) in the original R code. Each dot is one observation. The colors group observations by sample, independent of the order in the dataset.
- The chart in `site.js` uses the [four paired evaluations](https://github.com/Richard202019Wang/Memora/blob/main/docs/retrieval.md#phase-3-multi-source-reading-trial). Sum the counts before computing recall. Only 36 questions were held out. The chart measures the share of required sources cited.
- The [worker test](https://github.com/Richard202019Wang/Memora/blob/main/docs/cluster.md) checks data integrity in a local Kubernetes cluster.

GitHub Pages serves the root of `main`. The portfolio uses local type and a skyline photograph divided into five panes. [Photo and font credits](assets/credits.txt) include the [Toronto skyline by Manas Kale](https://unsplash.com/photos/UWkDiZkcD80). Memora screenshots show a fictional notebook.
