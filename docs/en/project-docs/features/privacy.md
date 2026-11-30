---
title: "Apps & Privacy"
parent: /project-docs/
---

<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

These controls manage per-app sensor access, clipboard access, and cross-app launches.

## App Sensor Access

Open **App sensor access** in Settings and select an app to manage:

| Policy | Behavior |
| --- | --- |
| Allow all | No additional restrictions |
| Block for 6s on open | Temporarily blocks sensor access each time you enter an app screen |
| Always block | Blocks sensor access continuously until changed |

This restricts sensors such as the accelerometer and gyroscope.

> [!TIP] Shake gestures or motion features stopped working
> Reset the app's sensor access policy to **Allow all**.

## App Clipboard Access

Open **App clipboard access** and set each app to **Allow**, **Ask**, or **Deny**. The policy applies to both reading and writing the clipboard.

When set to **Ask**, a confirmation dialog appears when the app accesses the clipboard:

- Unchecked **Save permanent rule**: Deny applies only to this request; Allow grants temporary access for a short window.
- Checked **Save permanent rule**: Saves the decision as a long-term rule for the app.
- Dismiss or press Back: Denies this request without saving a rule.

## App Launch Control

Manages cross-app redirects such as a browser opening a shopping app. After enabling protection in **App launch control**, you can configure rules by:

| Rule | Best for |
| --- | --- |
| Source app | Preventing a specific app from freely launching other apps |
| Target app | Preventing a specific app from being launched by other apps |
| App pair | Managing launches between one specific source and target app |

Each rule can be set to **Allow**, **Ask**, or **Block**. App pair rules take precedence over source or target rules.

The prompt displays both source and target apps. Check **Remember my choice** to save the decision for that pair; pressing Back or tapping outside cancels the launch.

Disabling protection preserves your existing rules.
