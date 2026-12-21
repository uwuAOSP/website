---
title: Building & Porting
---

<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

## Initialize

We recommend using uwuAOSP's Repo fork. Otherwise, retrying an interrupted shallow fetch may download the full history even when `--depth` is specified.

Using the release manifests is recommended:

```bash
repo init --repo-url=https://github.com/uwuAOSP/git-repo.git --repo-branch=main --no-repo-verify -u https://github.com/uwuAOSP/platform_vendor_uwu-versions.git -b main --git-lfs
```

Alternatively, you can track the development branch:

> [!NOTE] Development branch
> The development branch may be unstable.

```bash
repo init --repo-url=https://github.com/uwuAOSP/git-repo.git --repo-branch=main --no-repo-verify -u https://github.com/uwuAOSP/platform_manifests.git -b uwu-17.0 --git-lfs
```

## Sync Source

```bash
repo sync -c -j$(nproc --all) --force-sync --force-checkout --no-clone-bundle --no-tags --optimized-fetch --prune
```

## Set Up Build Environment

```bash
source build/envsetup.sh
lunch uwu_devicecode-cp2a-userdebug
```

> [!TIP] New devices
> For first-time porting, see [Device Bringup](bringup.md).

## Build an OTA Package

```bash
meow otapackage
```

## Related Documentation

<div class="preference-links">

- [Configure a device OTA update source](ota-json.md)
- [Configure AVB descriptors for custom partitions](avb-custom-partitions.md)
- [Soong-only](soong-only.md)
- [uwu_kernel](kernel/index.md)

</div>
