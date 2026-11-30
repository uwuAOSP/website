---
title: "External Desktop"
parent: /project-docs/
appBarTitle: "External Desktop"
---

<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

Prepare a device with video output support, an external display, and a compatible cable.

1. Open **uwuAOSP Plus! > External desktop** and enable the feature.
2. Connect a supported USB-C or HDMI display.
3. Use the taskbar and windows on the external display. Disconnecting returns display and input to the device.

> [!TIP] Use the external display only
> Enable **Blank internal screen**.

## Using a scrcpy Virtual Display

Connect via adb and verify that your scrcpy build supports `--new-display`. Enable **Allow scrcpy virtual display** in External desktop settings, then run on your computer:

```sh
scrcpy --new-display=1920x1080
```
