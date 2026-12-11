# VGenToolNya 0.3.0 Beta · Beta 2

- **备份与恢复默认：** 备份补齐 AI 服务商、模型、行为偏好及自定义提示词。恢复默认会重置普通和 AI 行为偏好，保留模型、API Key、提示词、业务资源和缓存。导入不会转移凭据或开启新的自动请求。
- **本地译文缓存：** IndexedDB 按账号、业务和语言复用译文，保留有效的旧译文，可查看和清理当前账号或所有账号的缓存。
- **发行校验：** 在更新索引之前校验公开发行、标签及实际下载文件的 SHA-256。

已安装：下载 ZIP，覆盖原目录中的扩展文件，然后在 `chrome://extensions` 对现有 VGenToolNya 点「重新加载」。无需重新安装。

## English

- **Backup and restore:** Backups now include AI provider/model preferences, behavior settings, and custom prompts. Reset restores general and AI behavior defaults while keeping models, API keys, prompts, resources, and caches. Importing does not transfer credentials or turn on new automatic requests.
- **Local translations:** The IndexedDB cache reuses translations by account, content type, and target language. It retains valid prior translations and lets you inspect and clear the current account's cache or all caches.
- **Release verification:** The update index is prepared only after verifying the public release, its tag, and the downloaded ZIP's SHA-256.

Already installed? Download the ZIP, replace the files in the existing extension folder, and click Reload for VGenToolNya at `chrome://extensions`.
