---
title: "配置设备 OTA 更新源"
parent: /building/
---

<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

## 配置清单地址

Overlay Updater 的 `updater_server_url`：

```xml
<resources>
    <string name="updater_server_url" translatable="false">https://...</string>
</resources>
```

> [!IMPORTANT]
> 链接必须为 HTTPS，并能直接通过 GET 返回 JSON

> [!WARNING]
> Updater 获取 JSON 时不跟随重定向

## 编写 JSON 清单

无需 `response` 包装。

Updater 只读取 `files[0]`。

没有可以提供的更新时请返回 `[]`。

示例：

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

| 字段 | 说明 |
| --- | --- |
| `version` | ro.uwu.release |
| `os_sdk_level` | ro.build.version.sdk |

> [!WARNING]
>
> Updater 暂不允许跨大版本升级，但仍能显示更新

> [!INFO]
>
> Updater 会自动跟随下载链接的重定向

> [!TIP] 获取元数据、大小和校验值
>
> ```bash
> unzip -p "$ota" META-INF/com/android/metadata
> wc -c < "$ota"
> sha256sum "$ota"
> ```
>
> `datetime` 是第一步中的 `post-timestamp`

## A/B 流式安装

将最终 ZIP 的 `META-INF/com/android/metadata` 中 `ota-property-files=` 的值填入 `files[0].ota_property_files`。

Updater 需要得知 `payload.bin` 和 `payload_properties.txt` 的范围。

下载服务器或 CDN 必须能按字节读取同一个 ZIP。在收到 `Range` 请求时，请返回 `206 Partial Content` 和对应的 `Content-Range`。

> [!WARNING]
> 流式请求失败时，Updater 不会自动改为完整下载
