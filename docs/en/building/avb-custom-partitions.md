---
title: Configure AVB descriptors for custom partitions
parent: /building/
---

<!--
SPDX-FileCopyrightText: The uwuAOSP Project
SPDX-License-Identifier: Apache-2.0
-->

Some devices include custom partitions, such as `countrycode` and `pvmfw` on some Qualcomm-based devices.

To meet the bootloader's verification requirements, you may need to configure AVB descriptors for these custom partitions.

## Determine the descriptor type

Extract `vbmeta.img` and the custom partition images you need to configure from the device's stock firmware package.

From the source root, run:

```bash
python3 external/avb/avbtool info_image \
    --image /path/to/vbmeta.img
```

Taking `countrycode` as an example:

```text
Hash descriptor:
  Image Size:            32 bytes
  Hash Algorithm:        sha256
  Partition Name:        countrycode
  Salt:                  ...
  Digest:                ...
```

Locate the corresponding partition by `Partition Name`, and determine its type from the descriptor header.

| Output identifier | Type | Description |
| --- | --- | --- |
| `Hash descriptor:` | Hash | Verifies image contents using a hash digest |
| `Hashtree descriptor:` | Hashtree | Verifies partition contents using a hash tree, typically used for dm-verity |
| `Chain Partition descriptor:` | Chain partition | Delegates verification to AVB metadata signed with the given public key |

In the example above, `countrycode` uses a Hash descriptor, so the Hash configuration should be used.

> [!TIP]
> The stock vbmeta may link to other partitions via Chain partition descriptors, such as `vbmeta_system` or `vbmeta_vendor`.
>
> Run the steps above on those images to inspect the descriptors they contain.

## Prepare the images

Place the raw images used to generate AVB descriptors in the device tree, for example:

```text
device/<vendor>/<device>/
└── vbmeta/
    ├── countrycode.img
    └── pvmfw.img
```

> [!IMPORTANT]
> The raw images must not contain an existing AVB footer.
>
> If an image contains an AVB footer, you can erase it with the following command:
>
> ```bash
> python3 external/avb/avbtool erase_footer \
>     --image /path/to/partition.img
> ```
>
> This command modifies the given image file in place.

## Configure the partitions

Choose the configuration method below based on the build system used by the device.

> [!TIP]
> When no partition size is specified, the build system automatically determines the output image size based on the image contents.

### Kati

The image filename must match the partition name, i.e., `<partition>.img`.

You can specify the partition size in bytes via `BOARD_AVB_<PARTITION>_PARTITION_SIZE`.

#### Hash

Taking `countrycode` and `pvmfw` as examples, set the following in `BoardConfig.mk`:

```make
BOARD_CUSTOMIMAGES_PARTITION_LIST += \
    countrycode \
    pvmfw

BOARD_AVB_COUNTRYCODE_ADD_HASH_FOOTER_ARGS := --salt <salt>
BOARD_AVB_PVMFW_ADD_HASH_FOOTER_ARGS := --salt <salt>

BOARD_AVB_COUNTRYCODE_IMAGE_LIST := device/<vendor>/<device>/vbmeta/countrycode.img
BOARD_AVB_PVMFW_IMAGE_LIST := device/<vendor>/<device>/vbmeta/pvmfw.img
```

`<salt>` can use the Salt from the corresponding stock partition descriptor.

When a non-empty `BOARD_AVB_<PARTITION>_ADD_HASH_FOOTER_ARGS` is specified, the build system generates a Hash descriptor for the corresponding partition.

#### Hashtree

For partitions using Hashtree, specify `BOARD_AVB_<PARTITION>_ADD_HASHTREE_FOOTER_ARGS` instead of `BOARD_AVB_<PARTITION>_ADD_HASH_FOOTER_ARGS`.

The rest of the configuration is the same as for Hash.

#### Chain partition

If chained verification is required, also specify the following variables:

| Variable | Description |
| --- | --- |
| `BOARD_AVB_<PARTITION>_KEY_PATH` | Signing key path |
| `BOARD_AVB_<PARTITION>_ALGORITHM` | Signing algorithm |
| `BOARD_AVB_<PARTITION>_ROLLBACK_INDEX_LOCATION` | Rollback index location |

> [!IMPORTANT]
> When `KEY_PATH` is specified, the build system generates a Chain partition descriptor in the parent vbmeta instead of directly including the partition's Hash or Hashtree descriptor.

> [!TIP] Inspect packaging configuration
>
> ```bash
> unzip -p "$target_files" META/misc_info.txt | \
>     grep -E '^avb_(countrycode|pvmfw)_'
> ```

### Soong-only

For devices with [Soong-only](soong-only.md) enabled, you can use the `avb_add_hash_footer` module to generate an image with a Hash footer.

Define the module in `Android.bp`:

```Android.bp
avb_add_hash_footer {
    name: "<partition>",
    src: "vbmeta/<partition>.img",
    partition_name: "<partition>",
    algorithm: "NONE",
    salt: "<salt>",
}
```

Declare the corresponding partition in `BoardConfig.mk`:

```make
BOARD_CUSTOMIMAGES_PARTITION_LIST += <partition>
```

> [!IMPORTANT]
> When using this approach, do not specify `BOARD_AVB_<PARTITION>_KEY_PATH` or `private_key`, and set `algorithm` to `NONE`.
>
> `avb_add_hash_footer` does not support Chain partition configuration.

> [!NOTE]
> The build system automatically includes the corresponding partition's Hash descriptor; there is no need to manually specify `include_descriptors_from_images`.

The module also provides the following optional properties:

| Property | Description |
| --- | --- |
| `filename` | Output image filename |
| `partition_size` | Partition size in bytes |
| `props` | AVB properties |
| `include_descriptors_from_images` | / |
| `rollback_index` | Rollback index |

## Verify

Inspect the generated vbmeta:

```bash
python3 external/avb/avbtool info_image \
    --image /path/to/built/vbmeta.img
```

Taking the Hash descriptors of `countrycode` and `pvmfw` as an example, the expected output is as follows:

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
