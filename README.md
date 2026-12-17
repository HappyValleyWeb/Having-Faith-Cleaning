# Having Faith Cleaning website

GitHub Pages builds this site with Jekyll. Day-to-day content is in `_data/`:

- `_data/business.yml`: phone number, street and hours
- `_data/services.yml`: the Services page and the home page service cards
- `_data/calendar.yml`: booked days, closed weekdays, months ahead
- `_data/prices.yml`: the "Rough prices" list
- `_data/faq.yml`: the home page questions
- `_data/gallery.yml`: the "More finished jobs" photos
- `_data/text/`: the headings and paragraphs on the home, services and about pages

Stephanie edits these at `/admin` (Sveltia CMS). Each save is a commit, and the site rebuilds in about a minute.

## Editor setup

1. `admin/config.yml` points at HappyValleyWeb/Having-Faith-Cleaning, branch main.
2. If the repo has a `.nojekyll` file, delete it, or the `{{ }}` tags will show on the site.
3. Sign in at https://havingfaithcleaning.com/admin with a GitHub personal access token (fine-grained, this repo only, Contents: read and write).
