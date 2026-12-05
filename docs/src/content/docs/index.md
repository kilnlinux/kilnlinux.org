---
title: Kiln Linux documentation
description: Start here. What Kiln Linux is, what works today, and where to go next.
---

Kiln Linux is an everyday desktop built on Arch Linux that stays light on old laptops. You keep Arch's repositories, pacman and systemd as they are. Kiln adds a live ISO with a menu-driven installer, XFCE with Kiln's look as the default desktop (six others to choose from), Firefox, LibreOffice and VLC, the Kiln Control Center, and `kiln`, a tool that keeps your package sets in TOML files.

![A fresh Kiln Linux install: the XFCE desktop with the Kiln wallpaper and panel, and the Control Center showing 503 MiB of memory in use](../../assets/xfce-desktop.png)

The screenshot comes from the project's install test in QEMU with 3 GiB of RAM: 503 MiB of memory in use with a terminal and the Control Center open. The minimal twmx desktop uses 290 MiB at the login console.

| Component | Choice |
| --- | --- |
| Base | Arch Linux: official repositories, pacman |
| Init | systemd |
| Desktop | XFCE on X11 by default; KDE Plasma, GNOME, twmx, i3, Sway, Hyprland, or none |
| Apps | Firefox, LibreOffice, VLC and the Control Center by default |
| Login | window managers start when you log in on tty1; XFCE, Plasma and GNOME get a login screen |
| Network | NetworkManager on the installed system; systemd-networkd and iwd on the live ISO |
| Audio | PipeWire, on by default |
| Swap | zram: compressed swap in RAM, half of RAM up to 4 GiB |
| Boot | systemd-boot, GRUB or Limine; UEFI and BIOS |

An installed Kiln system is an Arch system. The [Arch wiki](https://wiki.archlinux.org/) applies to it, and `sudo pacman -Syu` updates it.

:::caution[Beta]
Download the ISO from [kilnlinux.org/download](https://kilnlinux.org/download), or build it yourself from [the repository](https://github.com/kilnlinux/Kiln-Linux). Installs pass in QEMU on UEFI and BIOS, and Kiln has been installed on one real machine. [Status](./status/) lists what has and hasn't been tried.
:::

## Where to go

- [Status and roadmap](./status/): what works, what nobody has tried yet, what's missing.
- [Installation](./installation/): build the ISO, boot it, run the installer.
- [Desktops](./desktops/): the seven choices, the XFCE default, twmx keys, switching later.
- [Configuration](./configuration/): services, autostart, keyboard layouts, the boot loader.
- [Package management](./package-management/): pacman, `kiln` and profiles.
- [Troubleshooting](./troubleshooting/): known problems and their fixes.
- [Development](./development/) and [Contributing](./contributing/): how Kiln is built, and how to help.
