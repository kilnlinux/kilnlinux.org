---
title: Status and roadmap
description: What works in Kiln Linux today, what nobody has tried yet, and what's missing.
---

Kiln Linux is in beta. Below, tested means someone ran it; written means it exists only in code. Each test ran against the repository as it stood on that date. The repository's [docs/testing.md](https://github.com/kilnlinux/Kiln-Linux/blob/main/docs/testing.md) has the full record.

## Tested and working

### Real hardware

- On 2026-11-08 the live ISO booted from a USB stick on a real PC.
- By 2026-11-28 a user had installed Kiln on real hardware from the ISO and reported that the installed system works. The machine and the options chosen were not recorded.

### Installs in QEMU

`make e2e` installs the ISO unattended in QEMU, boots the result and logs in. Every run below passed the installer's own checks (kernel, initramfs, boot loader, root UUID in the boot entry and fstab, `/boot` in fstab, the user, os-release, `kiln doctor`) and booted the installed system.

- **Firmware and boot loaders:** UEFI with systemd-boot, GRUB and Limine; BIOS with GRUB and Limine.
- **Encryption:** LUKS2 root on UEFI with systemd-boot, and on BIOS with GRUB and with Limine. The passphrase typed at boot unlocks root.
- **Filesystems:** ext4, and btrfs.
- **Kernels:** `linux`, and `linux-lts` and `linux-zen` each as the only kernel.
- **twmx, i3, Sway, Hyprland:** after a tty1 login the desktop starts, Super+Return opens its terminal, and the test checks over the serial port that `kiln list` works and the window manager and its bar are running. Sway and Hyprland ran without a GPU, on QEMU's standard VGA.
- **XFCE** (the default): the test logs in at LightDM, opens a terminal, records memory use (503 MiB in use with a terminal and the Control Center open, in a VM with 3 GiB of RAM, on 2026-12-05), checks that zram swap is on, and opens the Control Center. Its update toast showed a real kiln release from GitHub. On the v0.2.0 ISO this passed on UEFI with systemd-boot (504 MiB), BIOS with GRUB (497 MiB), a LUKS2-encrypted root (499 MiB) and btrfs (511 MiB). In a VM sized like an old laptop (2 GiB of RAM, 2 CPUs) it passed too: 491 MiB in use, zram unused, 3.0 s from kernel to the login screen on an SSD. With Firefox open on a large Wikipedia page in the same VM: 1106 MiB in use, 845 MiB still available, 1 MiB in zram swap.
- **KDE Plasma, GNOME:** the install boots to SDDM and GDM. The test checks this by screenshot and doesn't log in.
- **os-release:** after reinstalling the `filesystem` package, `/usr/lib/os-release` still says Kiln.

### By hand

- A user installed Kiln on a VM through the interactive menus, with ext4 and twmx. The install finished, the system booted, and logging in on tty1 started twmx.
- Manual partitioning: partitioning a VM disk in cfdisk (GPT, a 1 GiB EFI System partition, the rest Linux filesystem) and picking the partitions in the installer works.
- `kiln apply` and `kiln remove --purge` ran against real pacman in a test root. The purge removed what kiln had installed and kept a package installed by hand.
- The installer's checks caught a real bug once: a boot entry for a fallback initramfs that current Arch no longer builds. The installer reported failure instead of success, and the entry no longer exists.

## Written but not yet tried

- Installing on real hardware.
- Logging in to XFCE, KDE Plasma and GNOME.
- Setting a root password.
- `linux-hardened`, and several kernels at once.
- The installer's failure path under real faults, such as losing the network during `pacstrap`. Tests with mocked commands cover each stage failing.

## Known limits

- No Secure Boot support. Turn Secure Boot off in your firmware settings.
- The installer copies the `[kiln]` repository from the ISO, and its packages aren't signed. `kiln-update.timer` checks GitHub releases daily for newer Kiln packages.
- The installer doesn't set an X11 keyboard layout. On a non-US keyboard, run `sudo localectl set-x11-keymap <layout>` after installing.
- Kiln hasn't measured boot time yet.

## Next

1. Install on real hardware.
2. Host the `[kiln]` repository online, signed, so its packages update with `pacman -Syu`.
