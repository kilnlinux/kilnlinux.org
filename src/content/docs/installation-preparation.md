---
title: Installation preparation
description: 'Get ready to install an Arch-based system like Kiln Linux: back up your data, set UEFI firmware options and write a verified USB drive.'
section: Start here
order: 3
status: mixed
---

> **Status:** There is no Kiln ISO yet. The steps below are general and apply to any Arch-based install.

## 1. Back up your data

Installing an operating system can erase disks. Copy anything you care about to another device first.

## 2. Check firmware settings

- Boot mode: **UEFI**. Kiln is planned to support UEFI only.
- Secure Boot: Kiln's Secure Boot support is not decided yet. Plan to disable it for early builds.
- Storage mode: AHCI or NVMe, not RAID, unless you know you need it.

## 3. Write the image to USB

On Linux, find the device with `lsblk`, then write the image. This erases the target device:

```sh
sudo dd if=kiln.iso of=/dev/sdX bs=4M status=progress oflag=sync
```

Replace `/dev/sdX` with your USB device, not a partition like `/dev/sdX1`. Tools such as Fedora Media Writer or Ventoy also work.

## 4. Verify the download

Always check the checksum and signature before writing. See [Download](/download) for the verification steps.
