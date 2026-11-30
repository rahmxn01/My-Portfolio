# Rahman portfolio

A creative portfolio for Shaquib Rahman. The source uses HTML, CSS, browser JavaScript and a dependency-free Node.js build. The deployment bundles DM Sans with its license. The Work editor uses Cloudflare Pages Functions and D1. The portfolio runs independently of OpenAI accounts and APIs.

## Design foundation

The Liquid Glass interface uses the existing warm red and plum gradients in dark mode and the existing lavender and rose gradients in light mode. The page retains its diagonal 155° base gradient and its three ambient radial lights.

| Role | Dark mode | Light mode |
| --- | --- | --- |
| Background | `#170b10` to `#0e0709` | `#f7eff9` |
| Text and muted text | `#fff5f1`, `#d9bbb8` | `#261932`, `#544360` |
| Accent and highlight | `#ff9d85`, `#ffc1ab` | `#9c392e`, `#5c4190` |
| Translucent glass and opaque fallback | `#2b161cbb`, `#261319` | `#fff8ffad`, `#f1e3f4` |
| Reflective rim and shine | `#ffe3d268`, `#ffd6c418` | `#ffffffef`, `#ffffffc9` |

DM Sans remains the interface typeface in weights 400–700, with the system sans-serif as a fallback. The existing glass panels use translucent fills, inset rim lighting, warm ambient shadows and selective background blur. Shared CSS variables control glass density, blur, curves and motion. Artwork and video retain their source colors.

## Preview locally

Install Node.js 22 or later. In the project directory, run:

```sh
node build.mjs
python -m http.server 8769 --bind 127.0.0.1 --directory dist
```

Open [the local preview](http://127.0.0.1:8769/). Run the build again after changing content, styles or assets. Cloudflare serves the production site's custom headers and error page. The Python preview serves the HTML, CSS, scripts and assets.

## Manage projects from the private Work editor

### Customize public pages

Sign in at [Work admin](https://rahmanicfolio.pages.dev/admin/) and open **Customize site**. You can update the portrait, showreel cover, browser tab icon, and link preview image. A public or unlisted YouTube link or a shared Google Drive link can replace the showreel. Use **Featured work** to choose and order the homepage showcase and featured projects on the Work page.

The same editor controls the navigation, homepage copy, biography, experience, education, services, process, contact links, and search descriptions. **Publish site updates** saves the changes and replacement images in the existing Cloudflare database. Use **Projects** to edit individual covers, video links, and case studies. The source's content files provide the defaults until site settings are saved.

Open [Work admin](https://rahmanicfolio.pages.dev/admin/) and sign in. Pick **Design project** or **Video**, enter a title and category, add a public link, choose a cover, and select **Publish to Work**. The editor resizes covers and puts the new project in the matching gallery immediately. Recently added projects also appear on Work.

For a design project, use an HTTPS link such as a Behance project. For a video, use a public or unlisted YouTube link, or a Google Drive file shared with **Anyone with the link**. Covers can be JPEG, PNG, or WebP.

Search the project list to find any published entry, including original Behance and Drive projects. Choose **Edit** to change its title, category, link, short summary, case study text or cover. Leave the cover field empty to keep the current image. **Save changes** updates the site's galleries and project page. **Delete project** removes the entry from public pages and the sitemap. Choose **Deleted** in the list to restore a project. These updates are stored in the existing Work database and take effect without a new deployment.

The admin editor runs only at the production hostname. Keep the Production D1 binding `WORK_DB` pointed to `rahmanicfolio-work`.

### Configure or rotate the administrator password

1. Download `admin-credential-setup.html` from the repository and open it locally. Select **Generate new credentials** and save the generated password in your password manager.
2. In the Cloudflare Pages **Production** settings under **Variables and secrets**, save the generated configuration value as an encrypted **Secret** named `ADMIN_AUTH`. The generated configuration and the login password are separate values.
3. Redeploy and test signing in at the production hostname. After verifying the new password works, remove the old `ADMIN_PASSWORD` binding and redeploy. Keep deployment previews restricted in Cloudflare Access.

The generator creates a random salt, a PBKDF2-HMAC-SHA-256 password verifier and an independent session signing key. The browser runs 600,000 PBKDF2 iterations at login. The Worker compares the SHA-256 digest of the derived credential and issues an expiring, secure session cookie. The editor is locked until `ADMIN_AUTH` is configured.

## Update the live site

The portfolio is live at [rahmanicfolio.pages.dev](https://rahmanicfolio.pages.dev/). Its source lives in [rahmxn01/My-Portfolio](https://github.com/rahmxn01/My-Portfolio/).

The former address at [shaquib-rahman.pages.dev](https://shaquib-rahman.pages.dev/) redirects to the corresponding page on Rahmanicfolio.

The Rahmanicfolio Cloudflare Pages project uses Direct Upload. After committing your updates to GitHub, set `SITE_URL` to `https://rahmanicfolio.pages.dev` in your shell and run `node build.mjs`. For PowerShell:

```powershell
$env:SITE_URL = 'https://rahmanicfolio.pages.dev'
node build.mjs
```

In the Cloudflare dashboard, open **Workers & Pages**, select **rahmanicfolio**, and choose **Create a new deployment**. Select **Production** and upload the resulting `dist` folder. Open the live site after deployment to check the update.

## Set up a separate Git-connected Pages project

1. Create an empty repository in your personal GitHub account, for example **rahman-portfolio**. A private repository works with the Pages Git integration. Upload these source files at the repository root by committing them with Git. If uploading through the GitHub website, extract the ZIP and upload its contents, including `public` and `content`.
2. In [Cloudflare Workers & Pages](https://dash.cloudflare.com/), choose **Create application**, select **Pages**, and select the option to import an existing Git repository. Connect GitHub and select the portfolio repository. Give the integration access to this repo.
3. Use these build settings.

   | Setting | Value |
   | --- | --- |
   | Production branch | `main` |
   | Framework preset | `None` |
   | Build command | `node build.mjs` |
   | Build output directory | `dist` |
   | Root directory | Repository root |
   | Production environment variable | `SITE_URL` set to the exact production HTTPS URL |

4. Deploy on the free plan. Cloudflare shows the assigned `pages.dev` address in the project dashboard. If you need to deploy once to get that address, add `SITE_URL` as a production build variable after the first deployment, then rebuild. The production URL enables canonical tags, absolute social images and the sitemap. If the default branch is different, set the `PRODUCTION_BRANCH` build variable to that branch name as well.
5. Check the homepage, About page, galleries, email and WhatsApp links on the live address. Test a Drive player in a signed-out browser. Push later changes to the production branch to redeploy automatically.

For a new empty GitHub repository, the equivalent upload commands are:

```sh
git init -b main
git add .
git commit -m "Build Rahman portfolio"
git remote add origin https://github.com/YOUR-USERNAME/rahman-portfolio.git
git push -u origin main
```

[Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Static sites](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/) · [Free plan file limits](https://developers.cloudflare.com/pages/platform/limits/)

## Update the portfolio

About is the landing page at `/`. Work links to the Design and Video & Motion archives, and Services and Contact have their own pages. The contact form prepares a draft in the visitor’s email app.

| Change | Where to edit |
| --- | --- |
| Contact links, biography, LinkedIn experience and education, services, featured work and process | `content/site.json` |
| Project names, categories, artwork and video sources | `content/work.json` |
| Add or replace local media | `public/assets/` |
| Colors, type, layout and animations | `public/site.css` |
| Theme, gallery controls, perspective and contact form behavior | `public/theme.js` and `public/site.js` |
| Page markup and search metadata | `build.mjs` |

A design entry needs an `id`, `title`, `category`, `image` filename and a project `url`. A film entry uses the Google Drive file ID as `id` and the Drive viewing URL as `url`. Keep those files viewable to anyone with the link for embedded playback. Compress thumbnail images to WebP and put them in `public/assets`. Use descriptive titles for accessible gallery entries. For assets directly on Pages, keep each file under 25 MiB.

To supply a smaller image for a project card, add a 420-pixel-wide WebP in `public/assets` and set the entry’s optional `thumbnail` to that filename and `imageWidth` to the original image’s width in pixels. When replacing a project cover, update both files and the width, or remove both optional fields.

The build creates one detail page per existing portfolio item under `/work/design/` or `/work/film/`. Project titles open those pages and cover images open the media preview. The Work editor creates detail pages for new entries automatically. The Contact form prepares a message in email or WhatsApp so the visitor can review it before sending.

## Portfolio sources

Carrd supplies the profile, biography, contact details and original portfolio links. The design archive contains 44 locally stored Behance covers linked to their full projects. The film archive indexes 62 videos from the linked long-form, cinematography, interiors and motion graphics folders. The homepage reel, supplied About portrait, design covers and video thumbnails are stored with the site. Longer original videos are played through Google Drive, and full design case studies remain available through Behance.

The site uses Rahman's work and an original interface. Fonts retain their respective SIL Open Font Licenses. Creative work retains the rights of its respective owners.

[Main Carrd portfolio](https://rahmanicfolio.carrd.co/) · [Video Carrd](https://rahmansportfolio.carrd.co/) · [Cinematography Carrd](https://rahmanography.carrd.co/) · [Behance](https://www.behance.net/shaquibkhan1)
