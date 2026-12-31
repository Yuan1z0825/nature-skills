# Advanced installation

[中文](advanced-installation.md) · [Back to README](../README_EN.md)

Use Node.js 20+ on Windows PowerShell, macOS or Linux. Choose one installation method per client to avoid duplicate discovery. The installer adds missing directories, including `nature-shared`, and preserves existing directories and links.

## Check available targets

`--list` reports configuration directories under your home directory and commands found on PATH. You can select a target even if it was not detected. Omit the options for an interactive prompt. From a local clone, replace `npx` and the archive URL with `node scripts/install.mjs`.

```sh
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --list
```

## Pi

Default directory: `~/.pi/agent/skills`.

```sh
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --agent pi
```

## oh-my-pi

The alias `omp` uses the same default directory, `~/.omp/agent/skills`.

```sh
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --agent oh-my-pi
```

## Custom directory

Replace `./my skills` with the directory your client reads. Preview with `--dry-run`, then remove it to copy files.

```sh
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --dest "./my skills" --dry-run
```

## Why is Pi missing from the skills CLI menu?

The [skills CLI](https://github.com/vercel-labs/skills) controls the menu in `npx skills add Yuan1z0825/nature-skills --global`. Version 1.13.1 groups Pi under the shared `~/.agents/skills` directory, so it can detect Pi without listing a separate choice. You can also run `npx skills add Yuan1z0825/nature-skills --global --agent pi`.
