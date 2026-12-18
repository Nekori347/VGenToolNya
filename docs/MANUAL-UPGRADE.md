# 手动覆盖和恢复 / Manual update and recovery

正常情况下不用卸载插件。按下面的顺序做，才会同时更新磁盘文件、Chrome 扩展和已经打开的 VGen 网页。

1. 从 [GitHub Releases](https://github.com/Nekori347/VGenToolNya/releases) 下载版本名开头为 `VGenToolNya-` 的浏览器安装 ZIP。不要选 Source code 或签名文件。
2. 解压出真正包含 `manifest.json` 的内容。完整覆盖第一次加载的原目录，确保覆盖后从原目录就能看到 `manifest.json`，而不是要再打开一层 `chrome-mv3`。不要只复制个别文件。
3. 打开 `chrome://extensions`，找到 VGenToolNya。若已停用，先启用。点扩展卡片自己的「重新加载」（只刷新管理页没有用）。
4. 刷新已有 VGen 标签。在插件「关于 → 安装与页面运行状态」里检查后台和页面是否一致。此处只有在目录已获授权时才检查磁盘。

若更新中断，插件还能打开时，优先使用「恢复上一版本」并按提示重新加载。若扩展已无法启动，插件本身不能修复：取原版本的完整官方 ZIP，完整覆盖到原记录的安装目录，然后在 Chrome 里重新加载原扩展。旧版与新版程序包可分别备份在原安装目录外。保留扩展 ID 和原 Chrome 配置，不要卸载重装或清除扩展数据。新版本需要更改权限或脚本适用范围时，也使用这个流程；Chrome 自己的授权提示不能跳过。

---

Do not remove the extension for a routine update.

1. Download the `VGenToolNya-<version>.zip` asset from [GitHub Releases](https://github.com/Nekori347/VGenToolNya/releases), not Source code or signature files.
2. Extract all program files into the original unpacked directory. It must contain `manifest.json` directly, not inside a second `chrome-mv3` directory. Do not copy only selected files.
3. Open `chrome://extensions`. Enable the extension if it was disabled, and click **Reload** on its own card. Refreshing the management page alone does not reload the extension.
4. Refresh open VGen tabs. **About → Installation and page status** distinguishes the extension, background worker and open pages. It only reads an already authorized folder.

If installation stops and settings still open, use **Restore previous version** and reload when prompted. If the extension will not start, download the previous official ZIP, replace all program files in the original registered directory, and reload the same extension in Chrome. Keep any backup outside that directory. Preserve the original extension ID and Chrome profile. Do not uninstall or clear extension data. Use the same manual route for a release requiring new permissions or content-script scope; do not bypass Chrome’s permission prompt.
