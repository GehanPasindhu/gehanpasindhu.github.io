# Gehan Pasindhu: Portfolio

Personal portfolio of Gehan Pasindhu, Senior Software Engineer and Tech Lead based in Colombo, Sri Lanka.

**Live site:** [gehanpasindhu.github.io](https://gehanpasindhu.github.io/)
**CV:** [Gehan-Pasindhu-CV.pdf](Gehan-Pasindhu-CV.pdf)

## Featured work

| Project | What it is |
| --- | --- |
| Sports broadcast automation | Real-time auction, lineup, and scoring data sent to on-air graphics for Key Sports Network |
| E-commerce stores | Client and company stores on WooCommerce, Magento, and Shopify, with payment gateway integrations |
| KSN Intelligence | Multi-sport analytics platform for leagues broadcast by Key Sports Network |
| CPL app | Official Ceylon Pickleball League app [App Store](https://apps.apple.com/lk/app/ceylon-pickle-league/id6802245070) · [Google Play](https://play.google.com/store/apps/details?id=com.ceylonpickleleague.cpl) |
| SLPL app | Official Sri Lanka Padel League app [App Store](https://apps.apple.com/lk/app/slpl/id6759237550) · [Google Play](https://play.google.com/store/apps/details?id=com.eventistry.slpl) |
| Earth's Pulse | Live global earthquake tracker [Website](https://earthspulse.netlify.app/) |

## Site features

- Interactive broadcast graphics demo with score, auction, and lineup modes
- Project filters by category
- Light and dark themes
- Responsive layout for desktop and mobile
- Content kept in JSON files, separate from the page design

## Built with

HTML, CSS, and JavaScript, with a small Node.js build script. There are no packages to install. The site is hosted on GitHub Pages.

## Project structure

```text
.
├── build.js                  # Builds index.html from the template and data
├── data/                     # Site content: jobs, projects, skills, education, links
├── src/index.template.html   # Page template
├── css/style.css             # Styles
├── js/main.js                # Theme, filters, and broadcast demo
├── index.html                # Generated page, do not edit directly
└── Gehan-Pasindhu-CV.pdf     # Downloadable CV
```

## Run it locally

You need [Node.js](https://nodejs.org/) and Python 3.

```bash
git clone https://github.com/GehanPasindhu/gehanpasindhu.github.io.git
cd gehanpasindhu.github.io
node build.js
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Update the content

1. Edit the matching file in `data/`, or `src/index.template.html` for the intro and page layout.
2. Run `node build.js` to regenerate `index.html`.
3. Check the page locally, then commit both your edits and `index.html`.
4. Push to `main`. GitHub Pages publishes the site.

Technology labels are defined in `data/tech.json` and links in `data/links.json`. Add new ones there before using them in a job, project, or skill group.

## Contact

- [LinkedIn](https://www.linkedin.com/in/gehanpasindhu/)
- [GitHub](https://github.com/GehanPasindhu)
- [Kaggle](https://www.kaggle.com/gpasindhu)
- [pasindhu97@gmail.com](mailto:pasindhu97@gmail.com)

© 2026 Gehan Pasindhu
