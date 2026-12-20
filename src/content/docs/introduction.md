---
title: Introduction
description: 'What Kiln Linux is: an Arch-based distribution with KDE Plasma, Btrfs snapshots and modules, who it is for, and its current development status.'
section: Start here
order: 1
status: mixed
---

Kiln Linux is an Arch Linux–based distribution in development, with a first stable release targeted for 2027. It pairs Arch's rolling packages with a small set of defaults, optional modules, Btrfs snapshots and a few system utilities.

> **Status:** Kiln has no public release yet. Pages marked **Proposed** describe planned behaviour that may change. Pages marked **Verified** contain instructions that work today.

## Who it is for

- Developers who want current toolchains without building a system from scratch.
- Gamers who want recent Mesa, kernels and Steam without manual setup.
- Linux users who like Arch but want a guided install, snapshots and sane defaults.

## What Kiln adds to Arch

| Area       | Arch Linux            | Kiln (planned)                                 |
| ---------- | --------------------- | ---------------------------------------------- |
| Install    | Manual, from the wiki | Guided installer, or a `kiln.toml` file        |
| Desktop    | Your choice           | KDE Plasma on Wayland, preconfigured           |
| Filesystem | Your choice           | Btrfs with a snapshot layout                   |
| Bootloader | Your choice           | Limine, with snapshot entries                  |
| Extras     | Packages              | Modules: named groups of packages and settings |

Kiln uses Arch's official repositories directly. It is not affiliated with Arch Linux or KDE.
