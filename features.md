# Portfolio features & design guide

Every design choice, feature, interaction and animation on the site, and how to see or use each one.

- **Run it locally:** `python3 -m http.server 8765` in the repo root, then open <http://localhost:8765/>.
- **No build step.** The site is `index.html` + `css/style.css` + `js/data.js` + `js/main.js` + `js/graph.js`.
- **To see the boot screen again,** open a new tab or private window. It plays once per browser session.

---

## Contents

1. [Design direction](#1-design-direction)
2. [Design system](#2-design-system)
3. [Patterns deliberately avoided](#3-patterns-deliberately-avoided)
4. [Page tour, section by section](#4-page-tour-section-by-section)
5. [The terminal (full reference)](#5-the-terminal-full-reference)
6. [Command palette](#6-command-palette)
7. [Keyboard shortcuts](#7-keyboard-shortcuts)
8. [Animation & motion inventory](#8-animation--motion-inventory)
9. [Accessibility](#9-accessibility)
10. [Mobile & touch](#10-mobile--touch)
11. [Data, honesty rules & how to update content](#11-data-honesty-rules--how-to-update-content)
12. [File map](#12-file-map)

---

## 1. Design direction

- **Concept: the site is a developer's workspace.** Each section is presented as something a developer would actually see:
  - About is `cat about.md`.
  - Experience is a `git log`.
  - Projects is `ls ~/projects`.
  - Skills are a `stack.json` file.
  - Contact is a `contact.sh` script.
  - The footer is a VS Code status bar.
- **Influences:**
  - **Apple:** large, tightly tracked display type, bento grids, generous whitespace.
  - **Vercel and Linear:** dark-first, hairline borders, monochrome with one accent.
  - **Developer portfolios:** terminal, ⌘K palette, git metaphors.
- **Motion level: expressive, but content never waits.** Every animation is skippable or runs alongside reading. All of it switches off for visitors who ask their system for reduced motion.
- **Honesty rule:** every number, tool and link on the page comes from the résumé or the actual GitHub repos (see §11).

---

## 2. Design system

All tokens live at the top of `css/style.css` (`:root`, `[data-theme="light"]` and the `prefers-color-scheme` block).

### Typography
| Role | Font | Notes |
|---|---|---|
| Body & headings | **IBM Plex Sans** (400–700) | Chosen for its engineering heritage; not on the "overused AI font" list. Headings are 600 weight with tight tracking (−0.035em, never tighter than −0.04em). |
| Code, labels, terminal | **IBM Plex Mono** (400–600) | Used for real code, data, paths and commands, not as decoration. Ligatures are off in the terminal so `->` renders like a real terminal. |

**Type scale (fluid, using `clamp`):**
- Hero headline: up to 4.75rem.
- Section titles: up to 3.5rem.
- Contact title: up to 4.5rem.
- Body: 1rem with line-height 1.6.

### Colour
Every text colour was measured against every surface it sits on. All pass WCAG AA (4.5:1). The lowest is 4.67:1.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#0a0b0d` | `#fafafa` | page |
| `--surface` / `--surface-2` | `#111216` / `#17181d` | `#fff` / `#f3f4f6` | cards, tiles, chips |
| `--text` | `#ececee` | `#0f1115` | primary text |
| `--muted` | `#9a9ba6` (6.4–7.1:1) | `#555764` | secondary text |
| `--faint` | `#82838e` (4.7–5.2:1) | `#6b6d78` | tertiary text |
| `--accent` | `#34d399` | `#047857` | the one accent: links, prompt, active states |
| `--hash` | `#fcd34d` | `#8f5a07` | git hashes, `freelance` branch |
| Red Cross band | `#a50e24` | `#c8102e` | solid red tile with white text (7.8:1 dark, 5.9:1 light) |

- **Code windows stay dark in both themes:** `--code-*` tokens, with syntax colours for props, strings, numbers and keywords.
- **The terminal uses its own ANSI-style palette:** green user@host, blue paths and folders, yellow hashes, cyan HEAD.

### Themes
- **Dark** is the default; **light** is a full re-theme.
- The first visit follows your system setting. After you toggle, the choice is remembered (`localStorage`, wrapped so a blocked storage can't break the page).
- **How to see it:** the sun/moon button in the nav, the palette's "Toggle theme", or `theme` in the terminal.

### Layout & shape
- **Container:** 1160px max with 1rem gutters.
- **Radii:** 16px for cards and tiles, 14px for windows, 10px for small controls, pill shapes for buttons.
- **Depth:** only the hero terminal and modal windows get a (neutral, offset) shadow. Everything else is defined by a 1px border.
- **Section rhythm:** large top and bottom padding, with a hairline divider between sections.

### Iconography
- Every icon is a drawn, inline SVG in one consistent stroke style. No emoji or Unicode symbols stand in for icons.
- External-link arrows (↗) and download arrows are SVGs too.

### Browser surfaces (themed, not left at defaults)
- **Text selection:** accent background.
- **Input caret:** accent colour.
- **Scrollbars:** thin and themed (the page, the terminal, the palette).
- **Focus ring:** 2px accent outline with an offset, on every interactive element.
- **Numbers:** tabular figures in the clock and counters, so digits don't jitter.

---

## 3. Patterns deliberately avoided

An Impeccable critique and detector pass removed patterns that make sites look AI-generated. They must not come back:
- Overused fonts (Geist, Inter and so on).
- Italic-serif display headings.
- Decorative grid backgrounds.
- Radial glows, spotlights and coloured "glow" shadows.
- Hairline border + wide shadow on every card.
- Hero "eyebrow" pills.
- Pulsing status dots.
- Decorative blinking cursors (the terminal cursor is real, because it sits on a real input).
- Gradient text.
- Purple/violet accent pairs.
- Cards nested inside cards.
- Small uppercase "kicker" labels above headings.
- Identical fade-in on every section.
- Unicode glyphs used as icons.
- The "big number + small label" stats template.

**Run the detector** with `~/.claude/skills/impeccable/scripts/impeccable detect index.html`. It should exit 0.

- **One reviewed suppression** lives in `.impeccable/config.json`: `cramped-padding` for `index.html`.
- **The reason** is that the static scan misreads the window title bars and section dividers as cramped. Measured in the browser, the title bars have 14–15px of space around their text and headings sit 128px below their divider.

**Also never shown:** job-seeking or availability language ("open to roles" and similar).

---

## 4. Page tour, section by section

### 4.1 Boot sequence
- **What it is:** a short BIOS/systemd-style boot log before the page:
  - `IMAD-BIOS v26.11`
  - `Memory check: 46k lines of Python … OK`
  - `[ OK ] Started ems-volunteer.service` and so on
- **How it ends:** the screen switches off like a CRT, collapsing to a bright line and then a dot, and the hero assembles itself in a staggered rise.
- **How to see it:** open the site in a new tab or private window. It plays once per session (`sessionStorage`).
- **Skip it** with any key, a click, a tap or a scroll.
- **It never shows** with reduced motion, or if storage is blocked. The page scroll is locked while it plays.
- **The hero terminal's intro** waits until the boot screen has cleared.

### 4.2 Navigation bar (sticky)
- **Logo `~/imad` + live path:** the path types itself as you scroll (`~/imad/experience`, `~/imad/projects` …), deleting and retyping like a shell.
- **Links** look like paths: `./about`, `./experience`, `./projects`, `./stack`, `./contact`.
  - The link for the section in view is highlighted.
  - On sections without a link (the hero, the graph) none is highlighted, so the nav never contradicts the path.
- **Search button** shows `⌘K` on Mac and `Ctrl K` elsewhere, and opens the command palette (§6). On phones it becomes a search icon.
- **Theme toggle:** plays the CRT power-cycle switch (§8).
- **Menu button (phones):** opens the links as a full-width dropdown.
- **Border:** a hairline border appears under the nav once you scroll.

### 4.3 Hero
- **Headline:** "I build software & learn from **data.**", with the accent colour on "data".
- **Intro:** one short paragraph with your name, role and working style. It contains no availability language.
- **Buttons:** **View projects** (scrolls) and **Résumé.pdf** (downloads as `Imad-Mahmoud-Resume.pdf`).
- **Interactive terminal:** see §5. It types `neofetch` on its own when it scrolls into view.

### 4.4 About ("The short version.")
A bento grid of tiles:
- **Bio:** your portrait, name and role, plus two paragraphs. The first is larger and in full text colour.
- **Currently:**
  - Cyber Security Intern @ TabbeqAI, with a filled accent dot meaning current.
  - M.S. Data Science.
- **Local time:** a live Beirut clock (`Asia/Beirut`) that updates every second.
- **Education:** M.S. Data Science and B.S. Computer Science (GPA 3.5).
- **Quote tile:** "Code decides; the model only judges." with what it means for Al-Rased.
- **k-means notebook cell:** a Jupyter-style `In [1]: KMeans(n_clusters=3).fit(X)` running live on random data.
  - Points get assigned and centroids glide over, with the iteration counter in the header.
  - When it converges it shows `converged · N`, pauses and starts on new data.
  - It only animates while it's on screen. With reduced motion it shows one finished frame.
- **Also off the clock:** SemiColon's CTF, plus gym, reading and puzzles.
- **Red Cross band:** a full-width **red** tile that ends the About section, "Off the clock, I'm on an ambulance crew with the Lebanese Red Cross." It's kept out of the Experience job history on purpose.
  - **Slides in from the left** the first time you scroll to it, with its text following in a short stagger.
  - A **heartbeat (ECG) trace** runs along the bottom with a bright pulse travelling across it.
  - It names the two things you built for the branch:
    - **The fundraiser platform:** the link jumps to its project card and flashes it.
    - **The hospital-codes study sheet:** links to its repo.
  - **Colours:** white text on Red Cross red, deeper red in the dark theme (contrast checked).
  - **No cross:** the red cross emblem itself is **deliberately not drawn**. It's protected under the Geneva Conventions and isn't meant for decoration, so the red and the heartbeat carry the identity.
- **Layout:** four columns on desktop, two on tablets, one on phones.

### 4.5 Experience: a git graph ("Where I've shipped.")
- **Shell command beside the heading:** `$ git log --author="imad"`. It sits beside the heading, never above it as a label.
- **Each role is a commit:** hash, branch/ref badge, `Date:`, a bold role title, then a **one-sentence outcome**.
- **"Show N changes"** expands the full bullet list (each bullet starts with `+` like a diff). The chevron rotates. Tags sit below.
- **The graph on the left draws itself as you scroll:**
  - The line ink fills from top to bottom, and each commit dot lights up and scales slightly as the line reaches it.
  - There are two lanes, matching your real timeline:
    - **`main`** (green): TabbeqAI → LAU IT → B.S. start (the "initial commit").
    - **`freelance`** (amber): forks after LAU IT and merges back into main at Nov 2026 (L.O.V.E. America Foundation).
  - Volunteering isn't a job, so it lives in About (the red band), not here. The graph code still supports an open, ongoing branch (`data-branch="open"`) if one is ever needed.
  - The graph redraws itself when you open or close "Show changes", so the lines always meet their commits.
  - With reduced motion it's fully drawn from the start.
- **Roles, newest first:**
  1. Cyber Security Intern @ TabbeqAI (Sept 2026 – present)
  2. Full-Stack Developer @ L.O.V.E. America Foundation (June – Nov 2026, freelance)
  3. Network Infrastructure Intern @ LAU IT Department (June – Oct 2025)
  4. Started B.S. in Computer Science @ LAU (Aug 2023)

### 4.6 Projects ("Selected work.")
- **Filters:** `--all`, `--ai-data`, `--web`, `--apps`, with a **sliding pill** that glides to the active filter.
  - Filtering shows a line like "Showing 4 of 17 projects in --apps · show all".
  - The filters also cover the "More on GitHub" list, which hides itself if nothing in it matches.
- **Featured project: Al-Rased.** It's open layout, not a card.
  - On the right, its `metrics.json` window **types itself in line by line** while the numbers **count up** (46k, 60, 52, 697, 15, 22/22, −75%) the first time it scrolls into view.
- **Ten project cards:**
  - L.O.V.E. America Foundation
  - Shop Lebanese
  - TopNote
  - Mila Academy
  - VeriVote
  - Automated Shorts Channel
  - Arzaya POS
  - Fundraising Event Platform (Lebanese Red Cross)
  - Strategy Backtester & Trading Bot
  - LEMS
- **What each card shows:** title, context line, description, tags, and a footer with its `~/projects/<name>` path plus links.
  - The links can include **live site ↗**, **download ↗** and **source ↗**. The arrow nudges on hover.
  - Every card has an **`open` button with a terminal icon**. It opens the popup terminal and visibly types `cd ~/projects/<name>` and `cat README.md` for you.
  - Cards lift 2px on hover.
- **More on GitHub:** a compact `ls -l`-style list with folder, name, one-line description, language dot and `source ↗`. It holds ReelGoodPicks, LRC Hospital Codes, two Unity games, the CedarElegance database and the Infrared Technologies site.
- **Private repos** (Al-Rased, L.O.V.E., the LRC fundraiser) have no source links.
- **Left off on purpose:** private client work, `Hangman` and `tictactoe`, and the Render pinger.

### 4.7 How it connects (entity graph)
- **What it is:** a live, force-directed graph of **you → where you worked → what you built → the tools used**. That's 48 nodes and 65 links, built from `js/data.js`.
- **Node types:**
  - **Me:** filled accent.
  - **Where:** hollow, outlined in the text colour (TabbeqAI, Freelance, LAU, LAU IT, Lebanese Red Cross, Personal).
  - **Project:** hollow accent ring.
  - **Tool:** small grey dot.
- **Entrance:** when it first scrolls into view, every node starts at the centre and **blooms outward** into its layout.
- **Hover a node:** its connections light up and everything else fades.
- **Drag a node:** the rest of the graph reacts.
- **Click a node** (or its label) to open the panel on the right:
  - **Me:** a summary, plus buttons for each place.
  - **A place:** its projects and tools as buttons, and **Read it in Experience**, which scrolls to that commit and opens its details. For the Lebanese Red Cross, the button is **Read about it**, which lands on the red band.
  - **A project:** description, tool buttons, **Open in terminal**, **View card** (scrolls to the card and flashes an accent outline on it), plus **Live / Download / Source** links when they exist.
  - **A tool:** which projects and places used it, and **Show these projects**, which filters the project list.
- **Clear the selection** by clicking empty canvas or pressing Esc.
- **Keyboard:** Tab moves through me, places and projects (tools are reached from the panel, which keeps the tab order short). Enter or Space selects.
- **Layout guarantees:** labels never overlap (labels push each other apart) and never leave the frame.
  - **On phones,** tool names are hidden until you tap a connected project or place, and the canvas is taller.
- **Some links worth spotting:** DNS connects your LAU IT internship to the L.O.V.E. deployment, and Python connects four projects.
- It only simulates while on screen. With reduced motion it lays out instantly, without animation.

### 4.8 Stack ("The toolbox.")
- **`stack.json`:** an editor window with a single tab and line numbers.
  - It includes languages, frontend, backend, data, AI, DevOps, **networking**, media/games and testing.
- **Tools are interactive:** 38 of the tool names in it link to your work.
  - **Hover or focus** a tool to see a tooltip, e.g. "**Rust** · used in TopNote · click to filter projects".
  - **Click (or Enter)** to filter the project list to everything built with it and scroll there.
  - **Networking items** (TCP/IP, DHCP, DNS, routers, switches, wireless APs) instead jump to your **LAU IT** entry in Experience and open it.
  - Tools with no evidence of where they were used (e.g. Java, OpenAI, pytest) stay plain text on purpose.
- **"What my public repos are made of"** is a real **GitHub Linguist** breakdown across your 15 public repos (fetched 18 Nov 2026).
  - It's a horizontal stacked bar using GitHub's language colours, with segments that **grow in, staggered**, when they come into view.
  - Hovering a segment shows a tooltip with its %, KB and which repos.
  - The legend lists every language with its percentage, and the source note is stated under the bar.
  - The split: TypeScript 28.9% · PHP 23.8% · C# 9.0% · Python 8.8% · Rust 7.6% · Unity shaders 6.9% · CSS 6.3% · HTML 3.6% · JavaScript 3.6% · Other 1.5%.

### 4.9 Contact ("Let's build something.")
- **Intro line:** "Have a project in mind, or want to talk systems and data? My inbox is open."
- **`contact.sh` window** with `--email`, `--phone`, `--github` and `--resume` rows.
  - **Copy buttons** on email and phone change to a green **"copied"** for 1.6s, and a "Copied" toast slides up.
- **Say hello** opens your mail app.

### 4.10 Status bar (footer)
- **Styled like VS Code:** a `main` branch icon, © year, live **path** (`~/projects`), live **line number** (`Ln 412, Col 1`, based on scroll position), live **Beirut time**, `UTF-8`, `HTML · CSS · JS`, and a `legacy/ ↗` link to the old site.
- **On desktop it's pinned to the bottom of the window,** like a real editor. Content scrolled into view never ends up hidden under it.
- **On phones it's a normal footer,** and the path and line items are hidden.

---

## 5. The terminal (full reference)

There are **two instances of the same shell**. Both share **one file system and one command history**, but each keeps its own current folder.
- **Hero terminal:** on the page.
- **Popup terminal:** opens from anywhere with **Ctrl+`**, the palette's **Open terminal**, any card's **open** button, or the graph's **Open in terminal**.
  - **Close it** with Esc, Ctrl+`, `exit`, the **red traffic light**, or a click outside.

### Look & behaviour
- **Bash conventions throughout:**
  - Prompt `imad@beirut:~/projects$`, with bold green user@host and blue path.
  - The window title follows the folder.
  - Errors use bash's exact wording, e.g. `bash: foo: command not found`, `Permission denied`, `Not a directory`.
- **Block cursor** that inverts the character under it and blinks. It follows ←/→ and turns hollow when the terminal isn't focused.
- **Line height 1.45,** with typed commands in the normal text colour.
- **Two-column output** (help, `ls`) wraps inside its own column, like real CLI help.
- **Hero intro:** a `Last login: …` line, then `neofetch` typed at human speed, then a hint. If you click or tab in, it finishes instantly.
  - Only one prompt is ever visible: the live prompt stays hidden until the intro ends.
- **`neofetch`** prints an ASCII "IM" logo (hidden on phones), role, study, degree, work, volunteer, location and stack, plus a row of colour swatches.
- **Phones:** the window says **"tap to type"** instead of "type help", and the popup hides its "esc to close" hint.

### File system (`~` = `/home/imad`)
```
~/
├── about/        bio.md · education.md · red-cross.md · off-the-clock.md
├── experience/   tabbeqai.md · love-america.md · lau-it.md · lau.md
├── projects/
│   ├── al-rased/         README.md · metrics.json (syntax-coloured)
│   ├── love-america/     README.md · site.url
│   ├── shop-lebanese/    README.md · site.url · repo.url
│   ├── topnote/          README.md · releases.url · repo.url
│   ├── mila-academy/     README.md · repo.url
│   ├── verivote/         README.md · repo.url
│   ├── shorts-pipeline/  README.md · repo.url
│   ├── arzaya-pos/       README.md
│   ├── lrc-fundraiser/   README.md
│   ├── trading-bot/      README.md · repo.url
│   ├── lems/             README.md · repo.url
│   └── more/             six *.url files (the smaller repos)
├── stack/        languages · frontend · backend · data · ai · devops · networking · media-games · testing (.txt)
├── contact/      email · phone · github
└── resume.pdf
```
- **`ls` shows a dimmed note beside every item,** e.g. the role and dates for each experience file, or the tool list for each stack file.
- **`.url` files print clickable links** with `cat`.

### Commands
| Command | What it does |
|---|---|
| `help` | List the commands (`exit` only appears in the popup) |
| `ls [path …]` | List a folder with notes (`-l`, `-a` and other flags are accepted) |
| `cd <path>` | Change folder: `..`, `~`, `~/x`, `/home/imad/x`, relative paths and trailing slashes all work. `cd` alone goes home |
| `cat <file …>` | Print a file. Markdown prints raw with bold headings, JSON is syntax-coloured |
| `tree [path]` | Box-drawing tree with `N directories, N files` |
| `open [section]` | Scroll the page to a section. `open projects` works from any folder, `open` alone opens the section you're in, `open resume.pdf` downloads it, and `open graph` works too. In the popup, it closes the popup first |
| `neofetch` | System info card |
| `resume` | Download the résumé |
| `theme` | Toggle light/dark with the CRT effect |
| `clear` | Clear the screen (or press Ctrl+L) |
| `exit` | Close the popup (in the hero: "logout? not today") |
| `pwd`, `whoami`, `date`, `echo …`, `history` | What you'd expect (`echo` output is escaped, so HTML can't be injected) |
| `github` | Open your GitHub profile |
| `about`, `experience`, `projects`, `stack`, `contact` | Shortcuts that run `ls ~/<that folder>` (`skills` and `dir` work too) |

### Easter eggs: the `sudo` menu
- **Every egg lives behind `sudo`.** It isn't listed in `help`, on purpose. `sudo` (or `sudo -l`) on its own lists every egg, like the real thing.
- **Discovery:** the first time any egg runs, a dim line says "Found one. Type **sudo** on its own to see every easter egg." (once per page load).

| Command | What happens |
|---|---|
| `sudo snake` / `snake` | Playable Snake in the terminal (arrows/WASD, q or Esc to quit, swipe on touch). Keeps a best score |
| `sudo pong` / `pong` | Pong against a slightly slow CPU: W/S or arrows, or drag on touch. First to 5 |
| `sudo hesoyam` / `hesoyam` | The GTA San Andreas cheat: health, armor and $250,000 |
| `sudo self-destruct` / `self-destruct` | Page sections fall away one by one, then return ("Nice try." under reduced motion) |
| `sudo fortune`, `cowsay <text>`, `coffee`, `vim` | Classic one-liners and a real vim screen |
| `sudo rm -rf /` | Meltdown: fake deletion logs, sections glitch out, kernel panic, reboot, everything returns. The prompt is hidden while it runs |

**Shell realism:** `rm -rf /` gets the real refusal, `rm <file>` says `Read-only file system`, `rm` alone says `missing operand`, `echo "hi"` drops the quotes, and the prompt hides while snake, pong, vim or the meltdown run.

### Right-click menu and secrets (`js/main.js`, `js/secrets.js`)
- **Right-click anywhere** (Shift+right-click keeps the browser's menu; links and inputs keep it too). Items: Open terminal, Command palette, Toggle theme, Back to top, Download résumé, Copy email, Copy page link, Open GitHub, View source, CRT mode, uptime. Right-clicking a project card or a section adds `cat <slug>/README.md` or `ls ~/<folder>` at the top. Arrow keys, Esc and the keyboard context-menu key work.
- **Hint:** a line under the hero terminal points at it, and disappears after the first right-click (and on touch).
- **Unlocking secrets:** right-click five times, or press **↑ ↑ ↓ ↓ ← → ← → B A** anywhere (case-insensitive). Five hidden items appear:
  - **Rest at a bench:** Hollow Knight scene on a canvas (masks heal, soul fills, Hornet dashes through). Click or Esc leaves.
  - **You died:** Dark Souls "YOU DIED" (EB Garamond), then "BONFIRE LIT".
  - **Wasted:** GTA V desaturated screen with a red title (Bowlby One stands in for Pricedown, which can't be embedded).
  - **Vice City:** a GTA VI sunset card.
  - **Style meter:** ULTRAKILL rank HUD that reacts to clicks, keys, scrolling and right-clicks; Esc turns it off.
- **CRT mode:** colour filter on `<html>`, scanlines, vignette, glass corners and a black bezel (the bend is an illusion, not a warp). Flicker is off under reduced motion.

### Terminal keyboard
| Key | Action |
|---|---|
| ↑ / ↓ | Step through command history (shared by both terminals, newest first) |
| Tab | Complete commands and paths. With several matches it extends to their common prefix, then lists them like bash. On an **empty** prompt Tab moves focus out of the terminal, so keyboard users are never trapped |
| Esc | Leave the hero terminal / close the popup (during snake, quits the game instead) |
| Ctrl+L | Clear |
| Ctrl+C | Abandon the current line (`^C`) |

---

## 6. Command palette

- **Open it** with **⌘K / Ctrl+K**, **/** (when you're not typing in a field), or the nav's **Search** button.
- **Close it** with Esc or a click outside.
- **Actions:**
  - **Navigate:** Go to About / Experience / Projects / Graph / Stack / Contact.
  - **Actions:** Copy email address, Download résumé, Toggle theme, Play snake, Open terminal (shows its `Ctrl \`` shortcut).
  - **Links:** GitHub, L.O.V.E. America Foundation site, Shop Lebanese (live), TopNote download, View legacy portfolio.
- **Search** ignores accents ("res" finds "résumé") and matches keywords ("cv" finds the résumé). It ranks exact prefix > word start > substring > fuzzy, and shows results as a flat list.
- **Page search:** typing 2+ characters also searches the text of every section (about, experience, projects, graph, stack). Matches show under "On this page" with a snippet and the section name; Enter scrolls to the match, focuses it and outlines it briefly. Tag chips and the terminal are skipped, and cards hidden by the active project filter aren't searchable until it's cleared.
- **Keys:** ↑/↓ to move (the mouse also highlights), Enter to run.
- **Every icon is a drawn SVG.** The panel drops in with a short slide-and-fade.
- **Navigating from the palette closes the popup terminal first,** so the page never scrolls underneath a modal.

---

## 7. Keyboard shortcuts

| Shortcut | Where | Action |
|---|---|---|
| ⌘K / Ctrl+K | anywhere | Open/close the command palette |
| / | anywhere (not while typing) | Open the command palette |
| Ctrl+` | anywhere | Open/close the popup terminal |
| Any key | during boot | Skip the boot sequence |
| Tab / Shift+Tab | anywhere | Move through controls (visible accent focus ring) |
| Enter / Space | graph node, stack tool | Select the node / filter by the tool |
| Esc | palette, popup, hero terminal, graph | Close / leave / clear the selection |
| See §5 | terminal | History, completion, clear, ^C, snake |

---

## 8. Animation & motion inventory

Every animation below is **switched off or made instant** for visitors who ask their system for reduced motion.

| Animation | Trigger | Timing | Notes |
|---|---|---|---|
| Boot log | first visit per session | ~95–165ms per line, ~1.5s total | skippable with any input |
| CRT switch-off (boot exit) | end of boot | 0.5s | collapses to a bright line, then a dot |
| Hero assemble | right after boot | 0.8s rise, staggered 80ms | only after the boot screen |
| Terminal intro typing | hero terminal comes into view | 55–125ms per character | instant if you click or tab in |
| Block cursor blink | terminal focused | 1.06s steps | real input caret |
| Visible typing for `open` | card/graph "open" buttons | 22ms per character | queued, never interleaves |
| Live nav path | scrolling between sections | 28ms per character, delete then type | |
| Status-bar line number | scrolling | every frame | |
| Git graph drawing | scrolling Experience | follows the scroll | dots light up and scale (0.45s) |
| `metrics.json` typing + count-up | first time in view | 75ms per line, 0.9s ease-out count | ends on the exact values |
| Filter pill | changing filter | 0.38s ease-out | hides when filtering by tool |
| Card hover lift | hover | 0.3s | 2px |
| Card flash | graph "View card", Red Cross fundraiser link | 1.4s accent outline | |
| Red Cross band slide-in | first time in view | 0.9s from the left, text staggered 80ms | visible at once with reduced motion |
| Heartbeat pulse | always (Red Cross band) | 3.2s loop | static with reduced motion |
| Link arrow nudge | hover/focus | 0.25s | ↗ moves 2px up-right |
| Button press | click | instant | 0.97 scale |
| Copy → copied | click copy | 1.6s | plus toast |
| Toast | copy actions | 0.2–0.3s slide | |
| Language bar grow | first time in view | 0.7s per segment, 60ms stagger | |
| Tooltip | hover/focus | 0.15–0.2s | hides when you scroll |
| Graph bloom | first time in view | physics, ~2–4s settle | only simulates while visible |
| Graph highlight | hover/focus a node | 0.2s fade | |
| k-means | always while visible | 0.9s per iteration, 2.5s pause | restarts with new data |
| Command palette pop | open | 0.18s | |
| Popup terminal pop | open | 0.18s | |
| Theme switch (CRT power cycle) | theme toggle | 0.26s off + 0.42s on | View Transitions API; instant switch in browsers without it |
| Meltdown | `sudo rm -rf /` | fake deletion log, sections glitch out as their folders go, ~3s kernel panic, a reboot screen, then everything returns | the whole sequence is skipped with reduced motion; input is locked while it runs |
| Snake | `snake` | 130ms per step | |
| Details chevron | Show/Hide changes | 0.25s rotate | |

---

## 9. Accessibility

- **Contrast:** every text colour passes WCAG AA in both themes (measured).
- **Skip link:** "Skip to content" appears when you press Tab first.
- **Focus:** visible on every control. The terminal shows a focus outline, and its block cursor turns solid.
- **Terminal:**
  - The input is a real, labelled `<input>`.
  - Screen readers hear **each command's output** through a hidden status line, never the typed intro.
  - Tab never traps you (see §5), and Esc leaves.
- **Graph:** nodes are buttons with labels (e.g. "Project: TopNote"), and the details panel announces changes. It's fully usable by keyboard.
- **Stack tools:** buttons with full descriptions ("Rust: used in TopNote. Press Enter to show these projects.").
- **Language bar:** has a text alternative listing every percentage. The legend repeats the numbers as text.
- **Filters:** use `aria-pressed`, and result counts are announced.
- **Command palette:** a combobox and listbox with an active descendant.
- **Decorative elements** (traffic lights, the k-means canvas, the git graph lines, the boot screen) are hidden from screen readers.
- **Reduced motion:** see §8.
- **Touch targets:** at least 44px on touch screens (filters, copy buttons, links, terminal buttons, the red close light, nav icons).

---

## 10. Mobile & touch

- **Layout:** single column. The bento grid, project grid and graph panel all stack.
- **Nav:** the links collapse into a menu, Search becomes an icon, and the buttons are 44×44.
- **Terminal:** 12px text, the ASCII logo is hidden, and the window says "tap to type". The input uses a 16px font so iOS doesn't zoom in when you tap it.
- **Popup terminal:** close it with the red light (enlarged hit area). The "esc" hint is hidden.
- **Snake:** swipe to steer, double-tap the board to quit.
- **Graph:** a taller canvas, tool names appear when you tap a connected node, and you can drag with a finger.
- **Status bar:** a normal footer instead of a pinned bar.
- **No sideways scrolling** at 390px (verified).

---

## 11. Data, honesty rules & how to update content

**Rules:**
- Every claim on the page comes from your résumé or your repos.
- Project ↔ tool links in `js/data.js` exist only where there's evidence (résumé, README, dependencies, GitHub Linguist).
- Private repos get no source links.
- No availability or job-seeking language anywhere.

**Where things live:**
- **`js/data.js`** is the single source for the graph, the stack ↔ project links and the language stats:
  - `contexts`: places you worked, with each one's `commit` index in the git log, or an `anchor` (the Red Cross points at `#redcross`).
  - `projects`: slug, title, context, blurb, tools, live/source links.
  - `more`: tools for the smaller repos.
  - `contextTools` / `stackContexts`: tools that belong to a role (LAU IT).
  - `languages`: Linguist bytes and colours.
- **Visible copy** (cards, experience entries) is in `index.html`.
- **Terminal files** are in the `FS` object in `js/main.js`.

**Add a project:**
1. Add a card in `index.html` (copy an existing `<article class="project">`, and set `data-category` and the `~/projects/<slug>` path).
2. Add `projects["<slug>"]` in `js/data.js` (the graph, the tool filter and the `open` button pick it up automatically).
3. Add a folder with a `README.md` under `projects` in the terminal `FS` in `js/main.js`.

**Add an experience entry:**
1. Add a `<li class="commit">` in `index.html`. Use `data-lane="1"` and `data-branch="merged"` for a branch that merged back, or `data-lane="2"` and `data-branch="open"` for an ongoing one.
2. Add the matching `.md` file in the terminal's `experience/` folder.
3. Update the `commit` indices in `contexts` in `js/data.js`.

**Refresh the language stats:** re-run the GitHub Linguist aggregation over your public repos and update `languages` in `js/data.js`.

---

## 12. File map

| File | Contents |
|---|---|
| `index.html` | All page content and markup, the boot overlay, the popup terminal and palette dialogs |
| `css/style.css` | Design tokens, components, all animations, responsive and reduced-motion rules |
| `js/data.js` | Shared facts (see §11) |
| `js/secrets.js` | The game secrets (Hollow Knight, Dark Souls, GTA, ULTRAKILL) unlocked from the right-click menu |
| `js/main.js` | Boot, theme, nav, filters, tooltips, terminal (file system, commands, easter eggs, snake), palette, git graph, metrics, language bar, live path, k-means |
| `js/graph.js` | The entity graph: force simulation, rendering, drag, keyboard, panel |
| `Imad Mahmoud CV.pdf` | Résumé (downloaded as `Imad-Mahmoud-Resume.pdf`) |
| `assets/img/profile.png` | Portrait |
| `legacy/` | The previous portfolio, kept intact and linked from the status bar |
| `404.html`, `favicon.svg` | Not-found page; tab and search-result icon |
| `CNAME`, `robots.txt`, `sitemap.xml` | Custom domain and search-engine files |
| `.impeccable/` | Local design-tool state (git-ignored) |
