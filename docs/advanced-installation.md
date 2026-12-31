# 进阶安装指南

[English](advanced-installation_EN.md) · [返回 README](../README.md)

适用于 Windows PowerShell、macOS 和 Linux，需要 Node.js 20+。同一客户端只选一种安装方式，避免重复加载。安装器只补充缺少的目录，包括 `nature-shared`，并保留已有目录和链接。

## 查看可用目标

`--list` 会检查主目录中的配置目录和 PATH 中的命令。未检测到的目标也可手动选择。省略参数可进入交互菜单。如果已克隆仓库，可在仓库根目录用 `node scripts/install.mjs` 替换 `npx` 和压缩包网址。

```sh
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --list
```

## Pi

默认安装到 `~/.pi/agent/skills`。

```sh
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --agent pi
```

## oh-my-pi

也可使用别名 `omp`，默认安装到 `~/.omp/agent/skills`。

```sh
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --agent oh-my-pi
```

## 自定义目录

把 `./my skills` 换成客户端读取的技能目录。先用 `--dry-run` 预览，确认后去掉该参数再运行一次即可复制文件。

```sh
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --dest "./my skills" --dry-run
```

## 为什么 skills CLI 菜单中没有单独的 Pi 选项？

原命令 `npx skills add Yuan1z0825/nature-skills --global` 的菜单由 [skills CLI](https://github.com/vercel-labs/skills) 管理。在 1.13.1 中，Pi 归入共享目录 `~/.agents/skills`，因此检测到 Pi 时可能没有单独选项。也可用 `npx skills add Yuan1z0825/nature-skills --global --agent pi`。
