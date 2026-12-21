---
title: 配置自定义分区的 AVB 描述符
parent: /building/
---

<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

部分设备包含自定义分区，例如部分高通平台设备上的 `countrycode` 和 `pvmfw`。

为满足引导加载程序的验证要求，您可能需要配置这些自定义分区的 AVB 描述符。

## 确定描述符类型

从设备的原厂固件包中提取 `vbmeta.img` 及需要配置的自定义分区镜像。

在源码根目录运行：

```bash
python3 external/avb/avbtool info_image \
    --image /path/to/vbmeta.img
```

以 `countrycode` 为例：

```text
Hash descriptor:
  Image Size:            32 bytes
  Hash Algorithm:        sha256
  Partition Name:        countrycode
  Salt:                  ...
  Digest:                ...
```

通过 `Partition Name` 找到对应分区，并根据描述符的标题确定其类型。

| 输出标识 | 类型 | 说明 |
| --- | --- | --- |
| `Hash descriptor:` | Hash | 通过哈希摘要验证镜像内容 |
| `Hashtree descriptor:` | Hashtree | 通过哈希树验证分区内容，通常用于 dm-verity |
| `Chain Partition descriptor:` | Chain partition | 将验证委托给使用给定公钥签名的 AVB 元数据 |

上述示例中，`countrycode` 使用 Hash 描述符，因此应选择 Hash 配置方案。

> [!TIP]
> 原厂 vbmeta 可能通过 Chain partition 描述符链接到其他分区，例如 `vbmeta_system` 或 `vbmeta_vendor`。
>
> 对这些镜像执行上述步骤即可查看其中包含的描述符。

## 准备镜像

将用于生成 AVB 描述符的原始镜像放入设备树，例如：

```text
device/<vendor>/<device>/
└── vbmeta/
    ├── countrycode.img
    └── pvmfw.img
```

> [!IMPORTANT]
> 原始镜像不应包含已有的 AVB footer。
>
> 若镜像包含 AVB footer，可使用以下命令擦除：
>
> ```bash
> python3 external/avb/avbtool erase_footer \
>     --image /path/to/partition.img
> ```
>
> 该命令会直接修改给定的镜像文件。

## 配置分区

根据设备使用的构建方式，选择以下配置方案。

> [!TIP]
> 未给定分区大小时，构建系统将根据镜像内容自动确定输出镜像大小。

### Kati

镜像文件名必须与分区名称一致，即 `<partition>.img`。

可通过 `BOARD_AVB_<PARTITION>_PARTITION_SIZE` 给定分区大小，单位为字节。

#### Hash

以 `countrycode` 和 `pvmfw` 为例，在 `BoardConfig.mk` 中设置：

```make
BOARD_CUSTOMIMAGES_PARTITION_LIST += \
    countrycode \
    pvmfw

BOARD_AVB_COUNTRYCODE_ADD_HASH_FOOTER_ARGS := --salt <salt>
BOARD_AVB_PVMFW_ADD_HASH_FOOTER_ARGS := --salt <salt>

BOARD_AVB_COUNTRYCODE_IMAGE_LIST := device/<vendor>/<device>/vbmeta/countrycode.img
BOARD_AVB_PVMFW_IMAGE_LIST := device/<vendor>/<device>/vbmeta/pvmfw.img
```

`<salt>` 可使用原厂对应分区描述符中的 Salt。

给定非空的 `BOARD_AVB_<PARTITION>_ADD_HASH_FOOTER_ARGS` 时，构建系统将为对应分区生成 Hash 描述符。

#### Hashtree

对于使用 Hashtree 的分区，给定 `BOARD_AVB_<PARTITION>_ADD_HASHTREE_FOOTER_ARGS`，而非 `BOARD_AVB_<PARTITION>_ADD_HASH_FOOTER_ARGS`。

其余配置方式与 Hash 相同。

#### Chain partition

若需要链式验证，还需给定以下变量：

| 变量 | 说明 |
| --- | --- |
| `BOARD_AVB_<PARTITION>_KEY_PATH` | 签名密钥路径 |
| `BOARD_AVB_<PARTITION>_ALGORITHM` | 签名算法 |
| `BOARD_AVB_<PARTITION>_ROLLBACK_INDEX_LOCATION` | 防回滚索引位置 |

> [!IMPORTANT]
> 给定 `KEY_PATH` 时，构建系统将在上级 vbmeta 中生成 Chain partition 描述符，而非直接引入该分区的 Hash 或 Hashtree 描述符。

> [!TIP] 查看打包配置
>
> ```bash
> unzip -p "$target_files" META/misc_info.txt | \
>     grep -E '^avb_(countrycode|pvmfw)_'
> ```

### Soong-only

对于启用了 [Soong-only](soong-only.md) 的设备，可使用 `avb_add_hash_footer` 模块生成带有 Hash footer 的镜像。

在 `Android.bp` 中定义：

```Android.bp
avb_add_hash_footer {
    name: "<partition>",
    src: "vbmeta/<partition>.img",
    partition_name: "<partition>",
    algorithm: "NONE",
    salt: "<salt>",
}
```

在 `BoardConfig.mk` 中声明对应分区：

```make
BOARD_CUSTOMIMAGES_PARTITION_LIST += <partition>
```

> [!IMPORTANT]
> 使用此方案时，不应给定 `BOARD_AVB_<PARTITION>_KEY_PATH` 或 `private_key`，并须将 `algorithm` 设为 `NONE`。
>
> `avb_add_hash_footer` 不支持 Chain partition 配置。

> [!NOTE]
> 构建系统将自动引入对应分区的 Hash 描述符，无需手动指定 `include_descriptors_from_images`。

模块还提供以下可选属性：

| 属性 | 说明 |
| --- | --- |
| `filename` | 输出镜像文件名 |
| `partition_size` | 分区大小，单位为字节 |
| `props` | AVB 属性 |
| `include_descriptors_from_images` | / |
| `rollback_index` | 防回滚索引 |

## 验证

查看生成的 vbmeta：

```bash
python3 external/avb/avbtool info_image \
    --image /path/to/built/vbmeta.img
```

以 `countrycode` 和 `pvmfw` 的 Hash 描述符为例，预期输出如下：

```text
Hash descriptor:
  Image Size:            32 bytes
  Hash Algorithm:        sha256
  Partition Name:        countrycode
  Salt:                  ...
  Digest:                ...

Hash descriptor:
  Image Size:            761856 bytes
  Hash Algorithm:        sha256
  Partition Name:        pvmfw
  Salt:                  ...
  Digest:                ...
```
