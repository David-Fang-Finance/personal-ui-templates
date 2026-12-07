#!/usr/bin/env node
'use strict';

const { cpSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } = require('node:fs');
const { homedir } = require('node:os');
const { dirname, join, resolve } = require('node:path');

const args = process.argv.slice(2);
const usage = 'Usage: personal-ui-templates [--skills-dir PATH]';
const customDir = args.length === 2 && args[0] === '--skills-dir' && args[1];

if (args.length === 1 && args[0] === '--help') {
  console.log(usage);
} else if (args.length && !customDir) {
  console.error(usage);
  process.exitCode = 1;
} else {
  const skillsDir = customDir
    ? resolve(customDir)
    : join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills');
  const target = join(skillsDir, 'personal-ui-templates');
  const source = dirname(__dirname);

  try {
    if (existsSync(target)) throw new Error('Skill already exists at ' + target);
    mkdirSync(skillsDir, { recursive: true });
    const staging = mkdtempSync(join(skillsDir, '.personal-ui-templates-'));
    try {
      cpSync(join(source, 'SKILL.md'), join(staging, 'SKILL.md'));
      cpSync(join(source, 'assets'), join(staging, 'assets'), { recursive: true });
      renameSync(staging, target);
    } finally {
      rmSync(staging, { recursive: true, force: true });
    }
    console.log('Installed ' + target);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
