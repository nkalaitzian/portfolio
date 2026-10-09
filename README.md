# Personal Projects Portfolio

A dark Jekyll portfolio using the [Chirpy theme](https://github.com/cotes2020/jekyll-theme-chirpy). The homepage highlights selected projects and links back to their repositories.

## Local preview

```powershell
bundle install
bundle exec jekyll serve
```

Open `http://127.0.0.1:4000/portfolio/` in a browser.

## Projects

Edit `index.html` to update the featured project and curated cards. The "More experiments" section loads public repositories from GitHub automatically.

Add repository names to the `exclude` list in `_data/github.yml` to hide them from the automatic list. The list already excludes projects shown in the curated cards, this portfolio, and repositories that are not ready to feature.
