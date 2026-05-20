# Docu Skill — Developer Guide

## What This Repo Is

This is the source repository for the **Docu** AI skill — a design document intelligence layer for AI coding assistants.

## Structure

```
docu-skill/
├── src/docu/SKILL.md          ← SOURCE OF TRUTH — edit this
├── .claude/skills/docu/       ← Claude Code local install (synced from src/)
├── .cursor/skills/docu/       ← Cursor local install (synced from src/)
├── cli/                       ← npm package (docu-skill)
│   ├── src/index.js           ← CLI installer script
│   ├── assets/SKILL.md        ← bundled copy for offline installs
│   └── package.json
├── skill.json                 ← registry metadata
├── CLAUDE.md                  ← this file
└── README.md
```

## Development Rules

1. **Always edit `src/docu/SKILL.md`** — never edit the platform copies directly
2. After editing, sync: `cp src/docu/SKILL.md .claude/skills/docu/SKILL.md && cp src/docu/SKILL.md .cursor/skills/docu/SKILL.md && cp src/docu/SKILL.md cli/assets/SKILL.md`
3. Bump version in `skill.json` and `cli/package.json` for every release
4. Test locally: `node cli/src/index.js init --ai claude --offline`

## Testing the Skill

To test how the skill behaves, open any mobile app project in Claude Code and verify:
- Describing an app idea → generates DESIGN.md
- Sharing code → updates DESIGN.md
- Asking "what's missing?" → returns status report

## Publishing CLI

```bash
cd cli
npm publish
```

Requires npm account. Package name: `docu-skill`
