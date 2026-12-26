# Updating the profile

Run python3 _src/build.py --pdf from the repository root with Python 3.9+, Tectonic and Noto Sans CJK installed. Omit --pdf to skip compilation.
The generator replaces marked sections in index.html, citation records, and ../resume.tex and ../resume-ko.tex. Edit the templates here for CV-only changes.

- profile.json: education, experience and update month (YYYY-MM).
- publications.json: bibliography, authors (* equal, † corresponding), links and optional selected rank. Article and inproceedings records are published.
- projects.json: bilingual entries; add a web summary to feature a project on the homepage.
- awards.json: awards and scholarships in both languages.
- news.json: five most recent entries are visible; older items are grouped by year.

Music programs live in music.html. Composer options come from the program credits.
