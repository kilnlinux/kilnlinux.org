---
title: Configuration
description: 'The planned kiln.toml format for Kiln Linux: describe your desktop, modules, performance profile and snapshot policy in one file you can version and reuse.'
section: System
order: 10
status: proposed
---

Kiln plans to describe a system in one file, `kiln.toml`: desktop, modules, profile and snapshot policy. The installer can read it, and `kilnctl` can apply changes from it.

> **Preview format.** The specification is not final.

```toml
[system]
distribution = "kiln"
desktop = "plasma"
session = "wayland"

[modules]
gaming = true
development = false

[performance]
profile = "balanced"

[snapshots]
enabled = true
before_updates = true
```

Build your own example with the configurator on the [home page](/#system).
