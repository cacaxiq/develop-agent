<div align="center">

# Develop Agent

### One request in. A finished, checked product out.

A crew of AI specialists plans it, builds it, attacks it, tries it and delivers it.<br>
And the ones who check are never the ones who built.

<img src="docs/mine.gif" alt="A mine where each robot is an agent: they plan, dig, inspect and deliver. A gem sent back by security is fixed and checked again. Five gems fill the great diamond: the product is ready." width="880">

**Claude Code · GitHub Copilot · OpenCode · Codex · Gemini CLI · Cursor**<br>
Plain files. No server, no account, no lock-in. MIT.

[**Install**](#install) · [See what it built](#it-has-already-built-a-real-product) · [How it works](#how-it-works) · [Guide](docs/guide.md)

</div>

---

## An AI writes code in minutes. Then you find out it was not finished.

The button that does nothing. The total that is wrong by a few cents. The test that passes because it checks nothing. The feature that quietly became smaller.

A single agent grades its own homework. This is a **team**, and nothing leaves until others, with other jobs and no part in writing it, have tried to break it:

| | |
|---|---|
| **It asks before it builds.** | A product owner tells you what it understood, and gives an honest go or no-go. |
| **It checks like it means it.** | QA uses the running product. Security attacks it. Somebody who has never seen it tries it with only the guide. |
| **It sends work back.** | A finding is not a note at the end. It goes to whoever owns it, and the checks run again. |
| **Its gate is a script.** | No AI decides that it is good enough. A program reads the verdicts: one missing, no delivery. |
| **It leaves everything written.** | What you asked, what was decided, what changed, who checked it: Markdown, in your repository. |

## It has already built a real product

<a href="https://github.com/cacaxiq/bank-classifier"><img src="docs/built-with-it.png" alt="Two screens of Bank Classifier: income and expenses by month, and the report of a month." width="880"></a><br>
<sub>Two of its screens, translated for this page, with invented data. Today its interface is in Portuguese.</sub>

[**Bank Classifier**](https://github.com/cacaxiq/bank-classifier) turns bank statements into a clear picture of where the money goes. One person described it, answered the questions at the start, and let the team work.

| | |
|---|---|
| **~24 hours** | from the first commit to the final version |
| **22 specs, 86 acceptance criteria** | every one with a test that names it |
| **3 machines** | the file people download was tested on Windows and on both kinds of Mac |
| **88 problems** | found and dealt with by its own checks before delivery, 6 of them serious |

One of the six: a certain kind of file lost the cents of every amount, without a word. All the tests were green. The reviewer found it by trying to break it.

**What it cost, too:** at least 29 million tokens, all on the strongest model. Version 1.0 is what we learned from that: it picks the lightest model that fits each task and asks only for the checks a change needs. How much that saves has not been measured yet. Everything, mistakes included, is [in the open](https://github.com/cacaxiq/bank-classifier/tree/main/.develop).

## How it works

```
 you ──► Plan ──────► Foundation ──► Build ──► Check ──────────────► Delivered
         PO           Infra          Devs      Reviewer · Security     Deploy
         Architect                     ▲       QA · somebody new
                                       │              │
                                       └── sent back ─┘
```

1. **Say what you want**, in your own words. The team asks what is missing, once.
2. **Approve the plan.** Small steps, in order, each with what "done" means. Or say *"do it all and call me when it is ready"*.
3. **Watch the mine.** Every agent is a robot on a [live board](docs/guide.md#the-board); every finished step, a gem.
4. **Get the product**, delivered where people can get it, on the systems you said it must run on.

You never memorize a command. "Continue", "the login is broken", "where are we?", "publish it" — the team knows what to do.

## Install

| Your tool | Install | How the roles run |
|---|---|---|
| **Claude Code** | plugin, below | as subagents, with hooks and `/develop:*` shortcuts |
| **GitHub Copilot** (VS Code, CLI, GitHub.com) | `copilot` | as custom agents, in `.github/agents/` |
| **OpenCode** (any provider, local models too) | `opencode` | as subagents, in `.opencode/agents/` |
| **DeepSeek Harness** | plugin index or `dsh plugin add`, [as described here](docs/harnesses.md#deepseek-harness) | one skill that installs the team in the project, then as `agents-md` |
| **OpenAI Codex** | `codex` | as custom agents, in `.codex/agents/` |
| **Gemini CLI** | `gemini` | as subagents, in `.gemini/agents/` |
| **Cursor, Windsurf, Zed** and any other that reads `AGENTS.md` | `agents-md` | one role at a time, or with the subagents of the tool |

What was tried in each one, and what was not, is in [docs/harnesses.md](docs/harnesses.md#what-has-been-tested).

### Claude Code

Inside Claude Code, run these two commands:

```
/plugin marketplace add cacaxiq/develop-agent
```

```
/plugin install develop@develop-agent
```

Then check the installation:

```
/develop:doctor
```

To update later: `/plugin marketplace update develop-agent`. To remove: `/plugin uninstall develop@develop-agent`.

### Every other tool

Clone this repository once:

```bash
git clone https://github.com/cacaxiq/develop-agent
```

Then install the team into your project, with the word of your tool from the table — here, `copilot`:

```bash
sh develop-agent/scripts/install.sh copilot /path/to/your/project
```

If people in the project use different tools, use `all`: they work on the same records. Then open your agent in the project and say what you want, as in Claude Code.

The command copies the team to `.develop/team/` and writes the files your tool reads. To update, `git pull` in the clone and run it again: it replaces only its own files and its own block in the instruction files. On Windows, run it in Git Bash. Gemini CLI asks you to approve the new roles the first time.

### Then start a project

Open your agent in the project's folder, with `git init` already done, and say what you want:

```
I want an app where my barbershop's clients book a time.
Ask me what you need, then do it all and call me when it is ready.
```

| Where | How to start | After that |
|---|---|---|
| **Claude Code** | `/develop:start <your idea>`, or just say it | plain conversation, or the `/develop:*` commands in the [guide](docs/guide.md) |
| **DeepSeek Harness** | `/develop-team <your idea>`; the first time it installs the team into the project | plain conversation; `/develop-team` again if the agent does not pick the team up |
| **Every other tool** | say it; the agent reads `AGENTS.md` | plain conversation |

The `/develop:*` commands exist only in Claude Code. Everywhere, later sessions go on with "continue", "where are we?", "add export to PDF", "the login is broken" or "publish it".

### Your preferences, once

Say what you always work with and the team stops asking. The file is `~/.develop/preferences.yml`, in your home folder (on Windows, `C:\Users\<you>\.develop\preferences.yml`), and it applies to every project. It does not exist until you create it:

- **In Claude Code**, run `/develop:setup`: it asks and writes the file in the right place.
- **In the board**, the Preferences tab only builds the file: a page in the browser cannot write to your home folder. Press **Download preferences.yml**, then move the download there:

  ```bash
  mkdir -p ~/.develop && mv ~/Downloads/preferences.yml ~/.develop/preferences.yml
  ```

  What you filled in is lost if you close the page before downloading.
- **By hand**, copy [templates/preferences.yml](templates/preferences.yml) there and edit it.

In any tool but Claude Code, this is also where you map the model tiers to models you have, under `models.tiers`. A project's `.develop/config.yml` wins over this file. More in the [guide](docs/guide.md#set-your-preferences-once).

## Is it for you?

**Yes**, if you want a product and not a snippet, if a mistake costs you something, or if someone will ask who approved it and why.

**No**, if you need a quick script. This is more process than that deserves, and it spends more tokens than a single agent.

## Go further

| | |
|---|---|
| [Guide](docs/guide.md) | first run step by step, day to day, the board, preferences, commands, questions |
| [Every tool, every model](docs/harnesses.md) | what was tested in each, local models, how models are chosen |
| [Workflow](docs/workflow.md) | the gates, the evidence, the limits of both |
| [For organizations](docs/guide.md#for-organizations) | a policy above everyone, approvals, an audit with no AI in it, Azure DevOps and Jira |

You need a coding agent, Git and a POSIX shell (on Windows, Git Bash). There is nothing to `npm install`.

> **Version 1.0.** The full run above was in Claude Code, with the version before this one. In the other tools the installation was checked and a whole project has not been run yet: [the exact list](docs/harnesses.md#what-has-been-tested). Tell us how yours goes.

## Contributing

Pull requests are welcome and go to the `develop` branch; every change is reviewed by the maintainer. See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md). Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
