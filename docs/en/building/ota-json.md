---
title: "Configure a device OTA update source"
parent: /building/
---

<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

## Configure the manifest URL

Override Updater's `updater_server_url` resource with an overlay:

```xml
<resources>
    <string name="updater_server_url" translatable="false">https://...</string>
</resources>
```

> [!IMPORTANT]
> The URL must use HTTPS and return JSON directly in response to a GET request.

> [!WARNING]
> Updater does not follow redirects when fetching the JSON manifest.

## Write the JSON manifest

No `response` wrapper is needed.

Updater only reads `files[0]`.

Return `[]` when no updates are available.

Example:

```json
[
  {
    "datetime": 1795824000,
    "type": "unofficial",
    "version": "17.0.183",
    "files": [
      {
        "filename": "...",
        "url": "...",
        "size": 1926282058,
        "sha256": "...",
        "os_sdk_level": 37
      }
    ]
  }
]
```

| Field | Description |
| --- | --- |
| `version` | ro.uwu.release |
| `os_sdk_level` | ro.build.version.sdk |

> [!WARNING]
>
> Updater does not currently allow major version upgrades, but it can still show those updates.

> [!INFO]
>
> Updater automatically follows redirects for download URLs.

> [!TIP] Get the metadata, size, and checksum
>
> ```bash
> unzip -p "$ota" META-INF/com/android/metadata
> wc -c < "$ota"
> sha256sum "$ota"
> ```
>
> `datetime` is the `post-timestamp` from the first command.

## A/B streaming installation

Put the value after `ota-property-files=` in `META-INF/com/android/metadata` from the final ZIP into `files[0].ota_property_files`.

Updater needs the byte ranges for `payload.bin` and `payload_properties.txt`.

The download server or CDN must support byte-range reads of the same ZIP. In response to a `Range` request, return `206 Partial Content` and the corresponding `Content-Range`.

> [!WARNING]
> If a streaming request fails, Updater does not automatically fall back to a full download.
