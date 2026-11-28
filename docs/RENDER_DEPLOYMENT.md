# Oppora: Render Deployment Roadmap

**Project:** Oppora — Student Opportunity Discovery and Application Management Platform  
**Institution:** ABESEC Ghaziabad  
**Developed & Maintained By:** Preet Chauhan · CSE 22  
**Team:** Full Stack Development Team

The deployed URL is deliberately blank in the main [README](../README.md). Fill it in only after the site is live and you have completed the evaluator checks below.

## 1. Prepare the GitHub version

1. Ensure the FSD submission changes have been merged into `main`.
2. Confirm `main` contains `package.json`, `package-lock.json`, `index.html`, `src/`, `public/`, `.node-version` and `render.yaml` at the repository root.
3. Open the repository's **Actions** tab and check the latest **Validate frontend** run. It runs the existing test suite, lint command and production build.

Repository: https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub

Optional local checks from the folder that contains `package.json`:

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
```

Run each command after the previous one succeeds. Open the preview address printed by Vite. These commands use Windows-compatible `npm.cmd`; on macOS/Linux use `npm`.

The project pins **Node.js 24.22.1** in `.node-version` so Render uses a compatible build runtime. No API keys, database credentials or application environment variables are required.

## 2. Connect Render to this repository

1. Sign in at https://dashboard.render.com.
2. Select **New → Static Site**.
3. Connect GitHub if prompted and grant Render access to **Oppora---An_opportunity_hub**.
4. Select the repository owned by **PREETCHAUHAN2005**.

The delivered application builds into static files. Choose **Static Site** in the dashboard. The `type: web` plus `runtime: static` combination in `render.yaml` is Render's Blueprint syntax for that same static service.

## 3. Enter the build settings

| Render Field | Value |
|---|---|
| Name | `oppora`, or another available name |
| Branch | `main` |
| Root Directory | Leave blank |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |
| Environment Variables | Leave empty |
| Start Command | Not required for a Static Site |

The code is already at the repository root; do not enter your local Windows path or `src` as the Render root directory. Vite writes the production site into `dist`.

Select **Deploy Static Site** and inspect the deployment logs. Wait for a successful deploy before testing the assigned site URL.

## 4. Configure React Router refresh support

When creating the site manually, add the following rule in the site's **Redirects/Rewrites** settings:

| Source | Destination | Action |
|---|---|---|
| `/*` | `/index.html` | Rewrite |

Save the rule. **Rewrite** serves the React entry point while preserving the requested URL, allowing routes such as `/explore` and `/login` to load directly.

The repository's `render.yaml` supplies this rule when using a **Blueprint**. A manually created Static Site still needs its dashboard rewrite configured.

## 5. Verify the deployed site as an evaluator

Open the actual HTTPS URL assigned by Render in a private/incognito browser window.

| Check | Expected Result |
|---|---|
| Landing page | Oppora renders and navigation works |
| Header | `ABESEC Ghaziabad` is visible next to the Oppora wordmark |
| Footer attribution | `Developed & Maintained By: Preet Chauhan · CSE 22` |
| Footer team | `Full Stack Development Team` |
| Footer copyright | `© 2026 ABESEC Ghaziabad. All Rights Reserved.` |
| Direct public routes | Open and refresh `/explore` and `/login` successfully |
| Student login | `student@example.com` / `OpporaDemo123!` opens the dashboard |
| Demo shortcut | `Continue with demo account` opens the student workspace |
| Sample workspace | `Load Sample Data` on the dashboard populates the demonstration state |
| Bookmarks and tracker | Save an opportunity, add it to the tracker, change its stage and edit notes |
| Deadline calendar | Saved/tracked deadlines appear on the calendar |
| Protected-route refresh | Refresh `/dashboard` while signed in; the session remains usable |
| Logout | Signing out returns the application to its public/demo login flow |
| Mobile layout | Header, footer, navigation and forms remain readable and usable |

**Available role:** Student. **Admin username/password:** N/A, because this version has no administrator role or admin dashboard.

Demo registration creates another local student profile using the same public demo password. Data belongs to the browser and does not transfer to another device or a different site origin. All listed opportunities are fictional sample data.

A successful production build does not by itself verify a live deployment; complete these checks against the assigned Render URL.

## 6. Finish the README and submit

1. Copy the working HTTPS site URL from Render.
2. Open `README.md` on GitHub.
3. Fill in the blank **Render URL** field under **FSD Evaluation Access**. Remove the explanatory HTML comment when inserting your link.
4. After completing the checks above, update the deployment verification text from pending to the actual result and date.
5. Commit the README change to `main`.
6. Reopen the repository README and test the displayed link.
7. Submit the repository URL and deployed Render URL with the student demo credentials.

Keep the role table accurate: document administrator access as N/A unless an actual administrator role is implemented later.

## Alternative: deploy using the included Blueprint

Use this route instead of the manual Static Site setup if you prefer Render to read `render.yaml`:

1. Choose **New → Blueprint** in Render.
2. Connect this repository and select `main`.
3. Keep the Blueprint path as `render.yaml`.
4. Review the proposed `oppora` Static Site and select **Deploy Blueprint**.
5. After deployment, perform the same evaluator checks and fill in the README URL.

The Blueprint includes the build command, publish directory, SPA rewrite, response headers and `main` source branch. If you already created a manual site, you can keep it and finish its settings without creating a second service.

## Common deployment issues

| Symptom | Check / Fix |
|---|---|
| Node version / engine error | Confirm `.node-version` is present. An existing `NODE_VERSION` dashboard variable overrides the file; align it with the pinned version if one was previously set. |
| `package.json` not found | Leave Root Directory blank; the package file is in the repository root. |
| `npm ci` reports a lockfile mismatch | Fix dependencies locally with `npm install`, commit the matching `package-lock.json`, then redeploy. |
| Publish folder missing | Use `npm ci && npm run build` and publish `dist`. Inspect the first build error in the logs. |
| Home works, but refreshing `/login` returns 404 | Add the `/*` → `/index.html` rule with action **Rewrite**. |
| Old header or footer is displayed | Confirm the FSD changes are on Render's selected branch and that its latest successful deploy includes that commit. |
| Student credentials rejected | Enter the exact email and password above, or use **Continue with demo account**. |
| Admin login unavailable | Administrator access is not implemented in this frontend prototype. |
| Workspace differs on another device | Browser-local persistence is the expected behavior; load sample data in the new browser if desired. |

## Official references

- [Render Static Sites](https://render.com/docs/static-sites)
- [Vite static-site build settings](https://render.com/tutorials/web-service-vs-static-site/static-sites)
- [Redirects and Rewrites](https://render.com/docs/redirects-rewrites)
- [Node.js version selection](https://render.com/docs/node-version)
- [Blueprint setup](https://render.com/docs/infrastructure-as-code)
- [Blueprint YAML specification](https://render.com/docs/blueprint-spec)
