---
title: Updates
description: 'How updates work on Kiln Linux, a rolling release built on Arch: updating with pacman, reading news first, and planned snapshots before each update.'
section: System
order: 7
status: mixed
---

Kiln is a rolling release: packages update continuously instead of in yearly versions.

## Updating (verified on Arch)

```sh
sudo pacman -Syu
```

Always update the whole system. Partial upgrades (`pacman -Sy package`) are unsupported on Arch and can break it.

## Before you update

- Read the [Arch Linux news](https://archlinux.org/news/) for manual interventions.
- Update regularly. Very large jumps are more likely to need intervention.

## What Kiln adds (proposed)

- A snapshot before every update.
- Kiln news in the Control Center, shown before the update starts.
- A boot entry to return to the pre-update snapshot.
