---
title: Recovery
description: 'How Kiln Linux plans to recover from bad updates with Btrfs snapshots and Limine boot entries, and why snapshots do not replace backups.'
section: System
order: 9
status: mixed
---

## How it is planned to work

Kiln installs to Btrfs with separate subvolumes for the system and for `/home`. Before updates and module changes, a read-only snapshot of the system subvolume is taken. If something breaks you can:

1. Roll back from the Kiln Control Center, or
2. Choose a snapshot from the Limine boot menu if the desktop does not start.

Rolling back the system does **not** change files in your home directory.

## Snapshots are not backups

Snapshots live on the same disk. They do not protect against disk failure, theft, accidental formatting or ransomware. Keep independent backups of personal files on another device.

## Today, on Arch (verified)

Snapper or Timeshift can provide Btrfs snapshots on an existing Arch install. See the Arch Wiki pages for Snapper and Btrfs.
