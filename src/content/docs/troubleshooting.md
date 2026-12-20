---
title: Troubleshooting
description: 'Troubleshooting Kiln Linux: read journalctl logs, fix a desktop that will not start, and solve pacman conflicts and keyring errors.'
section: Help
order: 11
status: verified
---

## Read the logs

```sh
journalctl -b -p err        # errors from this boot
journalctl -b -1 -p err     # errors from the previous boot
systemctl --failed          # services that failed
```

## The desktop does not start

1. Press `Ctrl` + `Alt` + `F3` to reach a text console and log in.
2. Check `journalctl -b -p err` for GPU or display errors.
3. If an update caused it, roll back to the previous snapshot (Kiln, planned) or downgrade the package from `/var/cache/pacman/pkg/`.

## pacman reports conflicting files or a keyring error

Update the keyring first, then the system:

```sh
sudo pacman -Sy archlinux-keyring && sudo pacman -Su
```

## Reporting bugs

Include your hardware, the output of the commands above, and the steps to reproduce. Public bug reporting opens with the first public build.
