<div align="center">
  <img src="docs/images/sprout.png" width="15%" alt="Sprout, a green seedling">
  <img src="docs/images/lumen.png" width="31%" alt="Lumen, a floating lilac robot with a cyan antenna">
  <img src="docs/images/lotl.png" width="15%" alt="Lotl, a pink axolotl">
  <h1>Lumen</h1>
  <p><strong>A little company for your desktop.</strong></p>
  <p>Start a focus session, jot down a thought, or run a local script.<br>
  When the work is done, your 3D companion might cycle across the screen.</p>
  <p><a href="#demo">Demo</a> · <a href="#quick-start">Quick start</a> · <a href="#meet-the-cast">Meet the cast</a> · <a href="#a-working-session">Focus and notes</a> · <a href="#local-skills">Local skills</a> · <a href="#development">Development</a></p>
</div>

Lumen floats above your windows in a transparent desktop overlay. Drag the mascot to a free corner, click it to open the command panel, and keep working through the empty space around it. You can turn **Always on top** off in Settings or from the tray.

## Demo

<p align="center">
  <a href="https://raw.githubusercontent.com/elmehdi-elfedini/lumen/main/docs/demo/lumen.mp4">
    <img src="docs/demo/preview.gif" width="720" alt="Ten modes in motion: thinking, Markdown notes, focus, local skills, headphones, dancing, cycling, wiping glass and sweeping, friend visits, and football">
  </a>
</p>

<p align="center">
  <strong><a href="https://raw.githubusercontent.com/elmehdi-elfedini/lumen/main/docs/demo/lumen.mp4">Watch or download the full demo</a></strong> · 46 seconds · 720p · Silent
</p>

The preview loops through all ten chapters. The full tour uses Lumen’s 3D models and animation code, with illustrated interface panels and shortened activity timings. The [MP4](docs/demo/lumen.mp4) includes chapters for players that support them.

| Time | Work and music | Time | Desktop breaks |
| --- | --- | --- | --- |
| 00:00 | Lumen gets an idea | 00:22 | Jelly dances |
| 00:04 | Pip types a Markdown checklist | 00:25 | Sprout rides across the desktop |
| 00:09 | A focus timer ends with confetti | 00:30 | Boba wipes the glass and sweeps |
| 00:14 | Find and approve a local skill | 00:35 | Two friends surprise Lumen |
| 00:18 | Lumen puts on headphones | 00:41 | Lumen scores a goal |

## Quick start

You’ll need **Node.js 22.18+**, npm, and a desktop with WebGL support. For the bundled skills, install **Python 3.9+** and **Go** and make sure they’re on your PATH. The companion, notes and timer work independently of those runtimes.

```sh
git clone https://github.com/elmehdi-elfedini/lumen.git
cd lumen
npm ci
npm start
```

The first install downloads Electron. On macOS, startup builds and locally signs `.lumen/Lumen.app` with the mascot icon. Keep that launcher inside the project. Run `npm start` again after changing the source.

| To do this | Try this |
| --- | --- |
| Show or hide the panel | Click the mascot |
| Move Lumen | Drag the mascot |
| Summon Lumen | <kbd>Control</kbd> + <kbd>Space</kbd>. If occupied, Lumen tries <kbd>Alt</kbd> + <kbd>Space</kbd>. Settings shows the active shortcut. |
| Start a timer | `Focus for 12 minutes` |
| Capture a thought | `Note: Ask about the launch date` |
| Find a note | `Open notes` → Library |
| Find a script | `/skills` or `/skills disk` |
| See more examples | `Help` |
| Quit | Open the tray menu and select **Quit Lumen** |

## Meet the cast

Choose **Settings → Mascot** or select **Surprise me** to try another character and theme. All twelve share the same notes and focus history.

<table>
  <tr>
    <td width="25%" align="center"><img src="docs/images/lumen.png" width="150" alt="Little robot"><br><strong>Lumen</strong></td>
    <td width="25%" align="center"><img src="docs/images/mochi.png" width="150" alt="Cat"><br><strong>Mochi</strong></td>
    <td width="25%" align="center"><img src="docs/images/pip.png" width="150" alt="Rabbit"><br><strong>Pip</strong></td>
    <td width="25%" align="center"><img src="docs/images/nova.png" width="150" alt="Star"><br><strong>Nova</strong></td>
  </tr>
  <tr>
    <td width="25%" align="center"><img src="docs/images/jelly.png" width="150" alt="Jellyfish"><br><strong>Jelly</strong></td>
    <td width="25%" align="center"><img src="docs/images/flare.png" width="150" alt="Flame"><br><strong>Flare</strong></td>
    <td width="25%" align="center"><img src="docs/images/sprout.png" width="150" alt="Seedling"><br><strong>Sprout</strong></td>
    <td width="25%" align="center"><img src="docs/images/boba.png" width="150" alt="Panda"><br><strong>Boba</strong></td>
  </tr>
  <tr>
    <td width="25%" align="center"><img src="docs/images/lotl.png" width="150" alt="Axolotl"><br><strong>Lotl</strong></td>
    <td width="25%" align="center"><img src="docs/images/orbit.png" width="150" alt="Ringed planet"><br><strong>Orbit</strong></td>
    <td width="25%" align="center"><img src="docs/images/clover.png" width="150" alt="Frog"><br><strong>Clover</strong></td>
    <td width="25%" align="center"><img src="docs/images/ember.png" width="150" alt="Dragon"><br><strong>Ember</strong></td>
  </tr>
</table>

*Portraits rendered from the project’s Three.js models with offline lighting. The panel artwork below illustrates an example session.*

Six themes change the controls, focus meter and skill completion cards. Pick **Aurora**, **Sunset**, **Mint**, **Lagoon**, **Rose** or **Dusk**. The macOS Dock icon stays Lumen.

### Between tasks

After ten quiet seconds, Lumen ponders an idea. At fifteen seconds the unused home panel folds away and Lumen takes a five-second nap. You can start these activities yourself or let them happen during idle time.

| In Settings | What happens |
| --- | --- |
| **Ride now** | Lumen rides along the entire bottom edge of the usable display, turns around and comes home. Set each leg to 6–24 seconds. |
| **Wipe & sweep now** | A squeegee clears droplets from the glass, then a broom sweeps a different spot. Glides take 1–8 seconds. This is a visual effect only. |
| **Friend visits** | **Bottom left** invites one or two friends. **Split corners** brings two from the upper and lower corners opposite Lumen. Silent speech bubbles follow each speaker. |
| **Football breaks** | **Shoot now** sends a spinning ball across the desktop into a responsive net. Lumen celebrates the goal and returns home. |
| **Music mode** | Choose **Headphones** to watch Lumen sit down and put on a headset, or **Dance** for a more energetic animation. |

**Idle movement** controls automatic rides and cleaning. Friend visits and football have independent switches. Click Lumen to interrupt. Reduce Motion pauses desktop travel, football and visits.

## A working session

A typical afternoon might start with `Focus for 25 minutes`. Halfway through, type `Note: Record a bicycle ride for the demo`. Lumen taps along on a miniature keyboard while you write. When time is up, a melody and a little dance mark the finish.

![Illustration of Lumen’s focus timer, Markdown checklist and focus completion card](docs/images/workflow.svg)

### Focus

Pick **2, 5, 15 or 25 minutes** on the home card, or enter a custom duration from 1 to 180 minutes. The meter shows progress, remaining time and the estimated finish time. Pause and resume whenever you need to. Lumen remembers the session across restarts.

When a session ends, the card shows the session length and today’s total. Choose **Take 5 min** for a break. In **Settings → Focus finish**, preview Bloom, Breeze or Velvet and set the celebration to **3–15 seconds**. Previewing leaves your totals alone.

### Markdown notes

Use **Notes → +** to write. Press <kbd>⌘</kbd> + <kbd>Enter</kbd> on Mac, <kbd>Ctrl</kbd> + <kbd>Enter</kbd> elsewhere, or choose **Done** to read the formatted note. Here’s a small example to paste in.

```md
# Demo ideas

- [x] Pick a mascot
- [ ] Record a bicycle ride

> Try **Split corners** with the Mint theme.
```

Check items directly in reading mode. Use **Edit** for the Markdown source, **Library** to search titles and contents, and the folder button to open the files. Notes also support numbered lists, italics, strikethrough, inline code and fenced code blocks.

The desktop app saves one plain UTF-8 `.md` file per note. On macOS, the folder is `~/Library/Application Support/lumen-companion/Notes`. To import a file, put it there with a lowercase `.md` extension and reopen the library. The limit is 1 MiB per file.

<details>
<summary>Existing notes, external edits and backups</summary>

The first time you open the file-backed notebook, Lumen copies older browser notes into the folder and retains the originals as a backup. Reopen the library to see external edits. If another editor changed the file while you were writing, use **Save copy** to preserve your version. Clearing text leaves an empty file. Deleting a file requires confirmation.

</details>

## Local skills

Lumen finds Python and Go scripts by matching your words against local folder names and README descriptions. The matching runs on your machine without an LLM or API key. Type `/skills` to browse the catalog. Each entry shows the skill name and description.

| Included skill | What to try |
| --- | --- |
| [hello](skills/hello/) | Enter a name to test the Python runner. |
| [world-clock](skills/world-clock/) | Compare Rabat, Paris, London, New York and Tokyo, or enter `Europe/Rome`. |
| [clean-text](skills/clean-text/) | Paste a list with extra spaces and duplicate lines. |
| [storage](skills/storage/) | Check free space on your home drive. |
| [word-count](skills/word-count/) | Enter a sentence to count its words with Go. |

For a first run, type **greet a person**, choose **hello**, enter a name and review the displayed command and working folder. Choose **Run skill**, then **See output**. You can stop a running process or inspect its logs and exit code.

> [!IMPORTANT]
> Only approve scripts you trust. Approved code runs with your account’s permissions and environment, including access to files and the network. Lumen rechecks the README and entry script before launch. Imported modules and later changes are outside that check.

### Add a skill

Create a direct child of `skills/` or point **Settings → Skills folder** at your own collection. This example takes a line of text and prints a URL-friendly slug.

```text
skills/
└── make-slug/
    ├── README.md
    └── main.py
```

**README.md**

```md
# Make slug
Turn an article title into a lowercase URL slug. Enter the title as one argument.
```

**main.py**

```python
import re
import sys

title = " ".join(sys.argv[1:]).lower()
print(re.sub(r"[^a-z0-9]+", "-", title).strip("-"))
```

Search for `/skills slug` and run it with `My First Demo`. The output should be `my-first-demo`.

<details>
<summary>Discovery, arguments and execution</summary>

- Lumen watches the selected folder and rescans every 15 seconds as a fallback. Hidden directories and symlink entries are skipped.
- Entry selection prefers `main.py`, then `main.go`, then a script named in the README, then a single unambiguous Python or Go file.
- Lumen runs `python3 main.py` or `go run main.go` from the selected folder. Windows uses `python`. Install dependencies beforehand. Use standalone Go entry files.
- Plain text is one literal argument. For several arguments enter a JSON array such as `["--name", "Ada Lovelace"]`. Lumen accepts up to 32 strings and does not interpret shell syntax.
- Logs stay in memory and are capped at 64,000 characters.

</details>

## Sound and privacy

The music button plays the selected animation without microphone access. For automatic beat detection, enable the microphone in **Settings → Music mode**. A green indicator shows when capture is active. Lumen processes bass pulses locally and does not save or upload audio. Rhythm detection can react to other sounds and may miss music heard only through headphones.

On macOS, **Send permission notification** opens a route to the microphone prompt. If you previously denied access, enable **Lumen** in **System Settings → Privacy & Security → Microphone**, then restart. The speaker button mutes chimes and melodies. Friend conversations are always silent.

## Development

The [Electron main process](electron/main.cjs) owns the transparent window, tray, hotkeys and local files. An isolated [preload bridge](electron/preload.cjs) exposes desktop actions to the React and TypeScript renderer. [Three.js and React Three Fiber](src/Mascot.tsx) draw the characters, GSAP handles expressive poses, and Framer Motion animates panels and visits.

| Command | Purpose |
| --- | --- |
| `npm start` | Type-check, bundle with Vite and launch the desktop app |
| `npm run build` | Check TypeScript and produce the renderer in `dist/` |
| `npm test` | Exercise skill discovery, Python and Go processes, notes, timers and animation logic |
| `npm run preview` | Open the UI-only preview with browser storage. Electron, GSAP and script execution are unavailable. |

The complete test suite needs Python and Go. Native window behavior, tray controls, notifications and global shortcuts require a desktop session.
