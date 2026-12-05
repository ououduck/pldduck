# RandomPIC 图片整理脚本

脚本 `scripts/convert-randompic-images.mjs` 使用项目的 `sharp` 依赖递归扫描 `C:\Users\plddu\Downloads\pic`，**只读源目录**，默认将结果写到相邻的 `pic-converted/`，不会修改或删除原图。

- 自动跳过所有名为 `ecy-h` 与 `ecy-v` 的目录（含子目录）。
- `fj/` 输出 JPG，其余分类输出 WebP。
- 每个顶层分类内按文件名自然排序，重新编号为 `1, 2, 3...`；分类中的子目录图片也纳入该序列。
- 完整解码失败的图片会记录并跳过，不中断批次；序号只分配给成功转换的图片。
- 转换中断后可使用 `--resume`。脚本会校验已有输出为连续编号且可解码，再从下一个序号继续；默认拒绝覆盖已有文件。
- 若输出目录含非连续编号或其他手工文件，脚本会拒绝续跑。

先预览：

```sh
node scripts/convert-randompic-images.mjs --dry-run
```

确认后开始转换：

```sh
node scripts/convert-randompic-images.mjs
```

转换中断后预览并续跑：

```sh
node scripts/convert-randompic-images.mjs --dry-run --resume
node scripts/convert-randompic-images.mjs --resume
```

默认使用 4 路并发；可通过 `--concurrency 1-16` 调低（例如内存较小时用 2）或调高。也可使用 `--source DIR`、`--output DIR`、`--webp-quality 1-100` 和 `--jpeg-quality 1-100` 自定义路径与编码质量。
