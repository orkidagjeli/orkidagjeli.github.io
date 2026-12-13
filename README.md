# Orkida Agjeli — Developer Portfolio

A minimal dark portfolio with separate Web Development and Machine Learning pages.

## Run locally
Open `index.html` in your browser. The project uses plain HTML, CSS and JavaScript, and fetches public repository data from the GitHub REST API.

## Customize your projects
Edit `config.js`:
- Add repository names to `WEB_PROJECTS` to show them on the Web Development page.
- Add repository names to `ML_PROJECTS` to show them on the Machine Learning page.
- Add your own bio and social links.

The language displayed on each card is read from GitHub's repository metadata.

## Publish with GitHub Pages
1. Create a new GitHub repository named `orkidagjeli.github.io`.
2. Upload all files in this folder to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
5. Your site will be available at `https://orkidagjeli.github.io` after GitHub Pages finishes deploying.

No build tools or dependencies are required.
