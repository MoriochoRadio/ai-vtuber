<img src="docs/readme/banner_en.jpg" width="100%" alt="ai-vtuber — No-Fault Stream, an AI VTuber learning a dungeon. Solo personal project, Dec 2026, a web game built with an AI coding tool (Claude). Starts blank (no pre-trained brain); first clear on try 6 – 14 (median; 1 of the 6 measured dungeons is mostly failed); 8 dungeons plus a new one every day">

<div align="center">

![JavaScript](https://img.shields.io/badge/JavaScript-screen_and_show-F7DF1E?logo=javascript&logoColor=black) ![C](https://img.shields.io/badge/C-dungeon_rules_and_network-A8B9CC?logo=c&logoColor=black) ![WebAssembly](https://img.shields.io/badge/WebAssembly-learning_in_the_browser-654FF0?logo=webassembly&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-r160-000000?logo=threedotjs&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-built--in_tests-339933?logo=nodedotjs&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-deployed-222222?logo=github&logoColor=white)

**Try it → [moriochoradio.github.io/ai-vtuber](https://moriochoradio.github.io/ai-vtuber/)**

[한국어](README.md) | **English**

</div>

> [!IMPORTANT]
> A solo personal project made with an AI coding tool (Claude). What I did and what AI did are listed [below](#work-split-with-ai). It is not a real broadcast: the other viewers in the chat and the points are all made up. The game itself is in Korean.

## At a glance

<table>
<tr><th width="130" align="left">Intent</th><td>Let people watch an AI learn a game from scratch, as a stream hosted by an anime-style character</td></tr>
<tr><th align="left">Period · Team</th><td>Dec 30 – 31, 2026 · solo (16 commits before this cleanup)</td></tr>
<tr><th align="left">Stack</th><td>JavaScript · dungeon rules and neural network in C compiled to WebAssembly · three.js r160 · Web Worker · GitHub Pages. No server and no outside AI service</td></tr>
<tr><th align="left">My role</th><td><b>Set the topic (an AI game with an anime-style heroine), picked from the candidates AI proposed, picked the character design and had the colors toned down, created the public repository and deployed to GitHub Pages</b></td></tr>
<tr><th align="left">Key results</th><td>A neural network filled with random numbers learns inside the browser and first clears <b>five of six measured dungeons on try 6 – 14 (median)</b>. The sixth is mostly failed within 30 tries<br>Faces and lines are not random; they are picked to match events in the actual play<br><b>8 install-free tests</b> pass (run on 2026-12-31)</td></tr>
</table>

<p align="center">
<a href="#1-why-i-built-it">Why I built it</a> ·
<a href="#2-what-it-does">What it does</a> ·
<a href="#3-how-i-built-it">How I built it</a> ·
<a href="#4-results-and-limits">Results and limits</a> ·
<a href="#5-review">Review</a> ·
<a href="#code-and-running-it">Code and running it</a>
</p>

## 1. Why I built it

An AI learning something is easily dull when all you see is numbers and graphs. So the learner got a face and a personality, and you watch it die, complain and go back in, like a stream. The host, Baek Daeyoung, is a former insurance claims adjuster who insists she is 0 percent at fault no matter what happens.

| Problem | Today | This project |
|---|---|---|
| **Dull&nbsp;learning** | Learning is shown only as a score graph | Faces, lines and an accident report show what was learned and why a run was lost |
| **Staged&nbsp;reactions** | A character's reactions easily drift away from the play | Reactions are picked from real events such as being stabbed, spotted or starving, and from the network's own hunch |
| **Only&nbsp;watching** | Viewers have no way to step in | Click the floor to give advice, or spend fake points on pranks. Trust changes with how often the advice is right |

## 2. What it does

Choose a nickname and today's case, then start the stream. Baek Daeyoung dies, practices in her head and goes back in until she finds the golden ladle. There are eight hand-drawn dungeons and one new dungeon generated every day.

<img src="docs/readme/screens_en.jpg" width="100%" alt="Four game screens (the UI is in Korean). 1 Lobby: a panel to choose one of eight dungeons or today's dungeon, and Baek Daeyoung wearing a headset. 2 On stream: the dungeon with health, food and oil bars on the left, Baek Daeyoung and subtitles in the middle, a made-up viewer chat on the right, cheer and prank buttons below. 3 Accident report: cleared on the ninth try, bars showing how close each try came to the ladle, 0% fault by her own claim and 58% by the investigation. 4 Eight of Baek Daeyoung's faces">

<p align="center"><sub>1 and 2 are the deployed page, captured on 2026-12-31 in a browser that cannot run 3D, so Baek Daeyoung appears as pre-drawn pictures. 3 and 4 are pictures that were already in the repository.</sub></p>

| User | What they can do |
|---|---|
| **Someone watching** | See how far each try got, what ended it and what the network's hunch is. Save the accident report as a picture at the end |
| **Someone giving advice** | Click the dungeon floor to point out a trap or a path. Typing "left", "trap" or "go for it" in Korean in the chat also works |
| **Someone playing pranks** | Spend fake points to put out the lamp, plant a trap, wake Muki (the monster) or drop a snack |
| **Someone patting her** | Pat her head or poke her cheek and she reacts to match her mood. It does not change the run |
| **Someone who wants to get closer** | On the title screen, **곁에 있기** (Stay close) lets you hold eye contact, high-five and play rock-paper-scissors with Daeyoung, give gifts and pick outfits. Names and lines change as you grow closer; her learning and the runs do not |

## 3. How I built it

The dungeon rules and the neural network are written in C and compiled to WebAssembly; the screen and the show are JavaScript. The network has about 66,000 numbers, and after every death it is adjusted using about 150 – 250 imagined runs of the same dungeon, played in the background (Web Worker). The method is PPO (reinforcement learning that slightly raises the probability of actions that went well), with no machine learning library.

```mermaid
flowchart LR
    R[Topic set · idea and design picked<br/>AI game with an anime-style heroine] --> A[Random network]
    A --> B[One run<br/>knows only what it sees and its notebook]
    B --> C[Turn what happened into events<br/>faces · lines · report]
    B --> D[After a death, practice in her head<br/>150 – 250 runs, PPO]
    D --> B
    V[Viewer advice and pranks] --> B
    B --> E[Golden ladle found<br/>brain saved for the next stream]
    C --> P[Deploy<br/>GitHub Pages]
    classDef mine fill:#FFFFFF,stroke:#C8322B,stroke-width:3px,color:#C8322B
    classDef plain fill:#FFFFFF,stroke:#9AA0A8,stroke-width:1px,color:#2B3038
    class R,P mine
    class A,B,C,D,E,V plain
```

<p align="center"><sub>Thick red border = steps I decided · gray = parts made with the AI coding tool (Claude)</sub></p>

**Some help is built in.** The practice in her head uses the real dungeon's rules and map. Cells she stepped on and traps that got her stay in a notebook and are not forgotten (after three starvation losses in a row she tears it up and starts a new one), and directions to the ladle and items within known cells are computed and given to her. People also decided what earns points. Every line is prewritten; no language model is used. Details are in [how Baek Daeyoung learns](docs/learning.md) (in Korean).

### Work split with AI

| | Work |
|---|---|
| **AI&nbsp;coding&nbsp;tool** | Proposing game ideas, designing the rules, C and JavaScript code, training and measuring, character drafts and 3D art, dialogue, tests, the docs and this README cleanup |
| **Me** | Set the topic (an AI game with an anime-style heroine) and picked from the candidates. Rejected the first hair and outfit and picked "the gamer streamer" out of three drafts. Had the colors toned down. Created the public repository and turned on GitHub Pages to deploy it |

## 4. Results and limits

| Item | Result |
|---|---|
| Tries&nbsp;to&nbsp;first&nbsp;clear | Median when a blank brain repeats a single dungeon: First Pot **6** · Shortcut Temptation **7** · Jelly Alley **9** · Rhythm Mill **11** · Dark Kitchen **14** · Hungry Granary **mostly failed within 30** (2026-12-31, measured in Node with the same code) |
| What&nbsp;practice&nbsp;adds | With only the notebook and no practice, First Pot is not cleared even in 60 tries |
| Effect&nbsp;of&nbsp;advice | Always pointing toward the ladle cuts the first clear from 5 tries to 3 – 4 in First Pot and from 6 to 4 – 6 in Jelly Alley (median over 6 random starts). Pointing out traps alone barely changes the number of tries |
| Automated&nbsp;tests | **12 play tests pass**, and so do the **9 tests of the closeness panel's counting and lines**, the **6 tests of the hand shapes and wrists** and the **7 tests that open the whole page** (`node --test`, Node 24, 2027-01-01) |

> [!WARNING]
> **Limits** — There is no record of how many random starts the first-clear table used, and the measuring script is not in the repository. The same dungeon gives different values for different random starts, so the baselines in the advice test are one to three tries lower than the table. Of the eight hand-drawn dungeons, "Free Feast" and "Three Doors" are not in the table. The browser used for this cleanup cannot run 3D, so how smoothly it moves was not seen, and sound and real phones were not checked either.

## 5. Review

After the first version, the commit history is largely about fixing repeated lines, reactions that did not fit the situation, and button text that could not be seen on the real page. If she followed advice too well the viewer would clear the dungeon for her, so right after following one piece of path advice she is less likely to follow the next.

**If I did it again**, I would put the script that measures tries to first clear in the repository, and write in the table how many random starts it used.

## Code and running it

| Location | Contents |
|---|---|
| [`game/`](game) | The trap dungeon. Rules and network are the C code in [`game/core/`](game/core) compiled to WebAssembly |
| [`src/play.js`](src/play.js) | Turns each step into events; advice trust; pranks |
| [`src/show.js`](src/show.js) · [`src/lines.js`](src/lines.js) | Staging and dialogue that turn events into faces and lines |
| [`src/practice.js`](src/practice.js) | Practice that runs behind the screen |
| [`src/bond.js`](src/bond.js) · [`src/bond-lines.js`](src/bond-lines.js) | The closeness panel: affection, gifts, wardrobe and its lines, saved apart from her brain |
| [`girl/`](girl) | Baek Daeyoung's 3D model, faces, gestures, outfits and accessories. Pictures in `girl/still` are used where 3D cannot run |

```bash
git clone https://github.com/MoriochoRadio/ai-vtuber.git
cd ai-vtuber
start index.html                    # Windows. Use open on macOS, xdg-open on Linux
npm test                            # 12 play, 9 closeness and 6 hand tests, nothing to install
npm install && npm run test:page    # 7 tests that open the whole page
npm run build                       # recompile the C code to WebAssembly (needs clang and lld)
```

A browser is all it takes to play; there is nothing to install, no login and no key. The learned brain is saved only in the player's browser.

## More

| Document | Contents |
|---|---|
| [How&nbsp;Baek&nbsp;Daeyoung&nbsp;learns](docs/learning.md) | Order of learning, help received, trust and hunch, measured values, how the fault percentage is decided (in Korean) |
| [Full&nbsp;project&nbsp;notes](docs/프로젝트_기록.md) | The entire previous README (in Korean) |
| [ai-trap-dungeon](https://github.com/MoriochoRadio/ai-trap-dungeon) | The repository the dungeon is based on, by the same maker. Part of the rules and network at commit `960a810` was copied, then advice and pranks were added |

<sub>External material: three.js (MIT) · VRoid sample model HairSample_Female (CC0) · fonts Gasoek One and Gothic A1 (OFL 1.1) · all characters are adults · code [MIT License](LICENSE) · third-party items [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)</sub>
