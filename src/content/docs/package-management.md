---
title: Package management
description: 'Package management on Kiln Linux: pacman commands for updating, installing and removing packages, plus using the AUR and Flatpak.'
section: System
order: 8
status: verified
---

Kiln uses pacman and the Arch repositories. These commands work on any Arch-based system.

| Task                                     | Command                    |
| ---------------------------------------- | -------------------------- |
| Update everything                        | `sudo pacman -Syu`         |
| Install a package                        | `sudo pacman -S name`      |
| Remove a package and unused dependencies | `sudo pacman -Rns name`    |
| Search repositories                      | `pacman -Ss term`          |
| Which package owns a file                | `pacman -Qo /path/to/file` |
| List orphans                             | `pacman -Qdt`              |

## The AUR

The Arch User Repository contains user-submitted build scripts. They are not reviewed by Arch. Read each `PKGBUILD` before building it.

## Flatpak

With the Flatpak module, applications from Flathub install sandboxed and update separately:

```sh
flatpak install flathub org.example.App
flatpak update
```
