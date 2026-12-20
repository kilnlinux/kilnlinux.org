---
title: Modules
description: 'Kiln Linux modules are named groups of packages and settings, such as gaming, development, printing or virtualization, that you add or remove in one step.'
section: Using Kiln
order: 6
status: proposed
---

A module is a group of packages plus the configuration they need. Adding a module installs both; removing it takes both away, with a snapshot first.

## Planned modules

| Module         | Purpose                                      | Requires   |
| -------------- | -------------------------------------------- | ---------- |
| gaming         | Steam, GameMode, 32-bit graphics libraries   | multimedia |
| development    | Compilers, build tools, git                  | containers |
| bluetooth      | BlueZ and Plasma integration                 | —          |
| printing       | CUPS and driverless printing                 | —          |
| virtualization | KVM/QEMU and virt-manager                    | —          |
| containers     | Podman and Distrobox                         | —          |
| flatpak        | Flatpak with Flathub                         | —          |
| multimedia     | Codecs and hardware video decoding           | —          |
| office         | Office suite and PDF tools                   | printing   |
| accessibility  | Screen reader, magnifier, on-screen keyboard | —          |
| laptop         | Power and backlight management               | —          |

## Planned commands

```sh
kilnctl module list
kilnctl module add gaming
kilnctl module remove gaming
```

`kilnctl` does not exist yet. The names above may change.
