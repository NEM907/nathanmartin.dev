# nathanmartin.dev

[Live portfolio](https://nathanmartin.dev/) · [Projects](https://nathanmartin.dev/#projects) · [LinkedIn](https://www.linkedin.com/in/nem907/)

I’m Nathan Martin, or Nem. I study software engineering at Western Governors University. I built a robot that opens the fridge and brings a soda to my desk. When I turned it into a game for my portfolio, I gave the fridge a chance to fight back.

[![My portfolio with its illustrated soda delivery robot and links to my work](public/social.png)](https://nathanmartin.dev/)

## Two things to try

**Soda Run** · Open **Arcade** on the [homepage](https://nathanmartin.dev/). Double jump with Space, dash with Shift or X, and pause with P. In the boss fight, dash into a red shot to send it back. Touch controls are built in.

**Emberfall** · [Send a caravan to Pinecross](https://nathanmartin.dev/projects/emberfall/). A safe trip delivers four units of ore. A wolf attack delays the cart and cuts the delivery in half. Drag the timeline backward to see exactly when the cargo changes.

<p>
  <a href="https://nathanmartin.dev/"><img src="docs/soda-run.png" width="38%" alt="The soda robot jumping over spikes in Arch City"></a>
  <a href="https://nathanmartin.dev/projects/emberfall/"><img src="docs/caravan.png" width="60%" alt="A wolf interrupts the delivery from Bell Foundry to Pinecross"></a>
</p>

## A bug worth reading about

The first version of the dash moved the robot forward 49 pixels. When the animation ended, the robot slid backward and gave up the distance it had just gained.

I fixed it by keeping the robot anchored to the camera and adding the extra distance to the course. The simulation advances in steps of 1/120 of a second. The [regression test](tests/arcade.test.mjs) runs two robots side by side, dashes one of them and compares their positions after every step. The first dash should add 49 pixels of distance, and a second dash should bring the lead to 98. The robot keeps that lead even in midair.

## Where the code lives

| Area          | Start here                                                                                  | What happens there                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Portfolio     | [Page template](src/page.html) · [Projects](src/projects.json) · [Build](build.mjs)         | One template generates the homepage and seven shareable project pages. Each project gets its own title, description and canonical URL. |
| Arcade        | [Game logic](src/run.ts) · [Canvas and input](src/arcade.ts) · [Sound](src/soundtrack.ts)   | Physics runs independently of rendering. Tests can play through all three boss phases without a browser.                               |
| Project demos | [Caravan](src/ember.ts) · [Pixel art](src/road.ts) · [Player map and sign-in](src/demos.ts) | Visitors can experiment with cargo, player counts and app permissions in their browser.                                                |
| Server        | [HTTP](server/app.mjs) · [Leaderboard](server/scores.mjs)                                   | Node.js serves the built files and accepts optional scores under preset nicknames.                                                     |
| Accessibility | [Theme](src/theme.ts) · [Navigation](src/site.ts)                                           | The site follows the system theme, supports keyboard navigation and respects reduced motion.                                           |

## Run locally

With Node.js 22 or newer and npm installed, run these commands from the repository root.

```sh
npm ci
npm start
```

Open [http://127.0.0.1:4178](http://127.0.0.1:4178). The server loads a snapshot of the site at startup. Restart it with `npm start` after editing the files.

| Command                | Purpose                                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| `npm run build`        | Compile TypeScript, copy static assets and generate pages, versioned asset URLs and a sitemap in `dist/`.     |
| `npm test`             | Rebuild and run the [test suite](tests/) locally. The HTTP tests use temporary ports and isolated score data. |
| `npm run format:check` | Check formatting with Prettier.                                                                               |
| `npm run format`       | Apply the project’s formatting rules.                                                                         |

TypeScript and Prettier are development dependencies. The running server uses Node’s built-in modules. No API keys, database or external game services are required.

## What’s included

This repository contains the portfolio, Soda Run and the interactive demos. The Emberfall gallery uses screenshots from the game. The caravan is a separate illustration that runs locally. The full game and the backend services featured in the case studies are separate projects.

The leaderboard keeps ten scores in memory by default. Set `SCORE_DIR` to a writable directory outside the repository to keep them across restarts. The server checks ticket age, elapsed time and score ranges. It does not replay each run.

The [résumé](https://nathanmartin.dev/nathan-martin-resume.pdf) is hosted on my site so there’s one copy to keep current. Bundled fonts include their [original licenses](public/fonts/).
