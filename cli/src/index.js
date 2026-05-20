#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const https = require("https");
const { execSync } = require("child_process");

const VERSION = "1.0.0";
const REPO = "cankamer/docu-skill";
const SKILL_URL = `https://raw.githubusercontent.com/${REPO}/main/src/docu/SKILL.md`;
const OS_HOME = require("os").homedir();

const PLATFORM_PATHS = {
  claude:   { local: ".claude/skills/docu/SKILL.md",   global: path.join(OS_HOME, ".claude/skills/docu/SKILL.md") },
  cursor:   { local: ".cursor/skills/docu/SKILL.md",   global: path.join(OS_HOME, ".cursor/skills/docu/SKILL.md") },
  windsurf: { local: ".windsurf/skills/docu/SKILL.md", global: path.join(OS_HOME, ".windsurf/skills/docu/SKILL.md") },
  copilot:  { local: ".github/skills/docu/SKILL.md",   global: path.join(OS_HOME, ".github/skills/docu/SKILL.md") },
  continue: { local: ".continue/skills/docu/SKILL.md", global: path.join(OS_HOME, ".continue/skills/docu/SKILL.md") },
};

const args = process.argv.slice(2);
const command = args[0];
const aiFlag = args.indexOf("--ai");
const globalFlag = args.includes("--global");
const offlineFlag = args.includes("--offline");
const aiPlatform = aiFlag !== -1 ? args[aiFlag + 1] : null;

function printHelp() {
  console.log(`
  docu-skill — living design documents for your AI coding assistant

  Usage:
    docu init --ai <platform>          Install for a specific AI assistant
    docu init --ai all                 Install for all supported platforms
    docu init --ai claude --global     Install globally (all projects)
    docu init --ai claude --offline    Install using bundled SKILL.md (no download)
    docu update                        Update SKILL.md to latest version
    docu uninstall --ai <platform>     Remove the skill
    docu versions                      Show version info

  Supported platforms:
    claude    → .claude/skills/docu/SKILL.md     (Claude Code)
    cursor    → .cursor/skills/docu/SKILL.md     (Cursor)
    windsurf  → .windsurf/skills/docu/SKILL.md   (Windsurf)
    copilot   → .github/skills/docu/SKILL.md     (GitHub Copilot)
    continue  → .continue/skills/docu/SKILL.md   (Continue)
    all       → all of the above

  Examples:
    docu init --ai claude
    docu init --ai cursor --global
    docu init --ai all
    docu uninstall --ai claude
`);
}

function fetchSkillMd() {
  return new Promise((resolve, reject) => {
    https.get(SKILL_URL, (res) => {
      if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve(data));
    }).on("error", reject);
  });
}

function getBundledSkillMd() {
  const local = path.join(__dirname, "..", "assets", "SKILL.md");
  if (fs.existsSync(local)) return fs.readFileSync(local, "utf8");
  throw new Error("Bundled SKILL.md not found. Try without --offline.");
}

function writeSkill(skillContent, destPath) {
  const dir = path.dirname(destPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(destPath, skillContent, "utf8");
}

function getTargetPath(platform, global) {
  const p = PLATFORM_PATHS[platform];
  if (!p) throw new Error(`Unknown platform: ${platform}`);
  return global ? p.global : path.join(process.cwd(), p.local);
}

async function cmdInit(platform, isGlobal, offline) {
  const platforms = platform === "all" ? Object.keys(PLATFORM_PATHS) : [platform];

  for (const p of platforms) {
    if (!PLATFORM_PATHS[p]) {
      console.error(`  ✗ Unknown platform: ${p}`);
      continue;
    }

    let skillContent;
    try {
      if (offline) {
        skillContent = getBundledSkillMd();
        console.log(`  → Using bundled SKILL.md (offline mode)`);
      } else {
        process.stdout.write(`  ↓ Downloading latest SKILL.md...`);
        skillContent = await fetchSkillMd();
        console.log(" done");
      }
    } catch (e) {
      console.log(` failed (${e.message})`);
      console.log(`  → Falling back to bundled version`);
      try { skillContent = getBundledSkillMd(); } catch {
        console.error(`  ✗ Could not get SKILL.md. Run with --offline or check your connection.`);
        continue;
      }
    }

    const destPath = getTargetPath(p, isGlobal);
    writeSkill(skillContent, destPath);

    const scope = isGlobal ? "globally" : "locally";
    console.log(`  ✓ Installed for ${p} ${scope}`);
    console.log(`    → ${destPath}`);
  }

  console.log(`
  ✅ Docu skill installed!

  How to use:
    1. Open your project in your AI assistant
    2. Describe your app: "I'm building a fitness tracker app..."
    3. The AI will automatically generate a DESIGN.md

  Or trigger manually:
    "Generate a design document for this project"
    "Update the DESIGN.md based on these changes"
    "What features are missing from the design doc?"

  GitHub: https://github.com/${REPO}
`);
}

async function cmdUpdate() {
  console.log("\n  Checking for updates...\n");
  let found = false;
  for (const [p, paths] of Object.entries(PLATFORM_PATHS)) {
    const localPath = path.join(process.cwd(), paths.local);
    const globalPath = paths.global;
    if (fs.existsSync(localPath) || fs.existsSync(globalPath)) {
      found = true;
      try {
        process.stdout.write(`  ↓ Updating ${p}...`);
        const content = await fetchSkillMd();
        if (fs.existsSync(localPath)) { writeSkill(content, localPath); console.log(" ✓ local"); }
        if (fs.existsSync(globalPath)) { writeSkill(content, globalPath); console.log(" ✓ global"); }
      } catch (e) {
        console.log(` ✗ ${e.message}`);
      }
    }
  }
  if (!found) console.log("  No installations found. Run `docu init --ai <platform>` first.");
  else console.log("\n  ✅ Update complete!\n");
}

function cmdUninstall(platform) {
  const platforms = platform === "all" ? Object.keys(PLATFORM_PATHS) : [platform];
  for (const p of platforms) {
    if (!PLATFORM_PATHS[p]) { console.error(`  ✗ Unknown platform: ${p}`); continue; }
    const localPath = path.join(process.cwd(), PLATFORM_PATHS[p].local);
    const globalPath = PLATFORM_PATHS[p].global;
    let removed = false;
    if (fs.existsSync(localPath)) { fs.unlinkSync(localPath); console.log(`  ✓ Removed local: ${localPath}`); removed = true; }
    if (fs.existsSync(globalPath)) { fs.unlinkSync(globalPath); console.log(`  ✓ Removed global: ${globalPath}`); removed = true; }
    if (!removed) console.log(`  — ${p}: not installed`);
  }
}

function cmdVersions() {
  console.log(`\n  docu-skill v${VERSION}`);
  console.log(`  GitHub: https://github.com/${REPO}\n`);
}

(async () => {
  console.log();
  if (!command || command === "help" || command === "--help" || command === "-h") {
    printHelp(); return;
  }
  if (command === "init") {
    if (!aiPlatform) { console.error("  ✗ Specify a platform: docu init --ai claude\n"); return; }
    await cmdInit(aiPlatform, globalFlag, offlineFlag);
  } else if (command === "update") {
    await cmdUpdate();
  } else if (command === "uninstall") {
    if (!aiPlatform) { console.error("  ✗ Specify a platform: docu uninstall --ai claude\n"); return; }
    cmdUninstall(aiPlatform);
  } else if (command === "versions") {
    cmdVersions();
  } else {
    console.error(`  ✗ Unknown command: ${command}`);
    printHelp();
  }
})();
