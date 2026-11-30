---
title: "System Updates"
parent: /project-docs/
---

<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

Open **Settings > System > Software updates**.

> [!IMPORTANT] Before updating
> Back up important data, ensure sufficient battery charge, and use update packages provided by your device's maintainer.

## Checking for Updates

Tap **Check for updates**. The updater may return two kinds of results:

- **Official release info**: Shows the latest uwuAOSP release; device builds are provided by maintainers.
- **Device OTA updates**: When your maintainer has configured an update feed, updates can be downloaded and installed directly from the updater.

## Installing a Local Package

1. Download the OTA ZIP from your maintainer and keep it in ZIP format.
2. Tap the import button in the top-right corner and select the ZIP file.
3. Wait for the import to finish.
4. Tap **Install** and follow the on-screen prompts.

## Installation & Reboot

A/B devices install updates in the background and let you reboot once finished.
Recovery-based devices reboot into recovery and require a compatible recovery specified by the maintainer.

> [!WARNING] During installation
> Do not force power off the device. Wait until the updater prompts you to reboot.
