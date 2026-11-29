# 交付说明（音频不随包提供）

本包是《铸算·华夏纪》第一章配乐接入后的源码交付，来自分支 `feat/ch1-bgm`，提交 `06ad13a`。

## 本包不包含

- `public/assets/audio/bgm/*.mp3`：26 首配乐因版权原因不随包分发。曲目清单、文件名、来源页见 `public/assets/audio/bgm/manifest.json`。
- `game.sqlite3`、账号数据、测试数据库：不包含。
- `.git`、`.bak-*` 备份、`__pycache__`、`.DS_Store`、日志：不包含。

## 运行

```bash
python3 server.py --init-admin   # 首次运行，按提示建管理员
python3 server.py                # 默认 http://127.0.0.1:8765/
```

## 补音频

把 26 个文件按 `<track-id>.mp3` 放进 `public/assets/audio/bgm/`，然后：

```bash
python3 tools/check_bgm_assets.py --strict
```

返回 0 即齐备。音频目录已在 `.gitignore` 中，不会进仓库。

## 版权

配乐版权归鹰角网络所有，仅用于课程内部演示，不公开分发；公开发布需替换为已授权曲目。
