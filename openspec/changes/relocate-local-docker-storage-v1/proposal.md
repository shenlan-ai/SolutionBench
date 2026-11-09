# Proposal

## Why

D 盘反复耗尽，Docker 虚拟磁盘已出现只读和 I/O 错误。用户明确授权将整个 Docker 虚拟磁盘迁往 C 盘，并要求先迁移再继续 benchmark 调整。

## What Changes

- 停止本机 Docker 引擎，迁移数据盘和 WSL 启动盘到 C 盘。
- 停机前记录容器、镜像、卷和原 benchmark，备份本地设置。
- 离线复制与 SHA256 核对后切换位置，保留旧路径兼容；确认数据完整与服务恢复后释放旧副本。
- 不修改项目业务代码、删除容器或卷、重置引擎；宿主机绑定目录保持原位置。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `engineering-workflow`：本机 Docker 存储维护与恢复证据。

## Impact

本机所有 Docker 项目短暂停机；设置、WSL 虚拟磁盘实际位置和本地维护证据。用户已授权迁移，不改变公共 API 或通用删除规则。
