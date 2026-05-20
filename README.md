# Docu — Project Design Document Skill

[![Version](https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge)](https://github.com/cankamer/docu-skill/releases)
[![npm](https://img.shields.io/npm/v/docu-skill?style=for-the-badge&logo=npm)](https://www.npmjs.com/package/docu-skill)
[![License](https://img.shields.io/github/license/cankamer/docu-skill?style=for-the-badge)](LICENSE)

**An AI skill that generates and maintains living design documents for your mobile and web app projects.**

Describe your app → get a complete `DESIGN.md`. Every code change keeps it accurate. Works inside Claude Code, Cursor, Windsurf, and more.

---

## The Problem

You're building a mobile app with AI assistance or a team. Nobody has time to write docs. The AI doesn't know what files exist, what's done, or what's missing. New developers spend hours reading code.

**Docu solves this.** One `DESIGN.md` file that always knows the current state of your project.

---

## What You Get

```
your-app/
└── DESIGN.md   ← auto-generated, always accurate
```

Inside:

- ✅ **Feature checklist** — `[ ]` planned, `[x]` built
- 🗂️ **File structure** — what's where and why
- 🏗️ **Architecture** — state, navigation, data flow
- 📱 **Screens & components** — every screen documented
- 🔌 **APIs & services** — all integrations listed
- 📦 **Dependencies** — packages and their purpose
- 📝 **Changelog** — what changed and when

---

## Install

```bash
npm install -g docu-skill
```

Then run inside your project:

```bash
docu init --ai claude      # Claude Code
docu init --ai cursor      # Cursor
docu init --ai windsurf    # Windsurf
docu init --ai copilot     # GitHub Copilot
docu init --ai continue    # Continue
docu init --ai all         # All of the above
```

### Global install (works for all projects)

```bash
docu init --ai claude --global
```

### No internet?

```bash
docu init --ai claude --offline
```

---

## How to Use

Once installed, just work normally. The skill activates automatically when you:

- Describe a new app idea → generates full `DESIGN.md`
- Show new code or a diff → updates relevant sections
- Ask "what's missing?" → returns a gap analysis

**Example prompts:**

```
I want to build a habit tracker app for iOS and Android...
```
→ Docu generates the complete DESIGN.md

```
I just added authentication with Supabase and a home screen
```
→ Docu updates the features checklist, APIs, and screens table

```
What features are still missing from the design doc?
```
→ Docu returns a status report with implemented vs missing features

---

## CLI Reference

```
docu init --ai <platform>        Install for a specific AI assistant
docu init --ai all               Install for all supported platforms
docu init --ai claude --global   Install globally (all your projects)
docu init --offline              Use bundled SKILL.md (no download)
docu update                      Update to latest version
docu uninstall --ai <platform>   Remove the skill
docu versions                    Show version info
```

**Supported platforms:** `claude` · `cursor` · `windsurf` · `copilot` · `continue`

---

## How It Works

The skill is a `SKILL.md` file placed in a directory your AI assistant watches:

| Platform | Path |
|----------|------|
| Claude Code | `.claude/skills/docu/SKILL.md` |
| Cursor | `.cursor/skills/docu/SKILL.md` |
| Windsurf | `.windsurf/skills/docu/SKILL.md` |
| GitHub Copilot | `.github/skills/docu/SKILL.md` |
| Continue | `.continue/skills/docu/SKILL.md` |

The file contains instructions that tell the AI how to generate and maintain design documents. No API calls, no external services. Just a markdown file that makes your AI smarter about documentation.

---

## Supported App Types

React Native · Expo · Flutter · Next.js · SwiftUI · Jetpack Compose · Vue · Nuxt

---

## Contributing

1. Fork this repo
2. Edit `src/docu/SKILL.md` (this is the source of truth)
3. Run `npm run sync` to propagate changes
4. Submit a PR

See [CLAUDE.md](CLAUDE.md) for development guidelines.

---

## License

MIT
