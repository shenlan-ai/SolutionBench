# Design

## Context

现有内置模板由 `go:embed` 提供，只在构建时存在；用户资源通过 API 写入 PostgreSQL。新增模板库应复用这两套边界：模板是文件集合，实例化结果才是可提交资源。

## Goals / Non-Goals

**Goals:**

- 本地用户可以把已验证资源打包并上传到当前后端。
- 模板 ID/version 不可变，参数替换确定且可审计。
- 模板文件不执行，只产生草稿。

**Non-Goals:**

- 不实现跨后端同步、共享市场或远程仓库。
- 不允许模板绕过资源 API 直接写入 Task/Solution/Plan。

## Decisions

### 1. 模板存储为文件 Map

选择：`project_templates` 表保存元数据、参数定义、文件 Map、内容 Hash 和时间。

理由：模板本质是一组 YAML/JSON/Markdown/CSV，不需要为每种资源建多态表。

### 2. 模板版本不可变

选择：`(id, version)` 唯一；同名新版本通过新记录创建，不覆盖旧版本。

理由：用户实例化和后续回放必须能追溯模板版本。

### 3. 参数替换是有限文本渲染

选择：模板文件中的 `{{parameter}}` 使用强类型参数默认值替换。对象和数组作为 JSON 序列化后嵌入。

理由：满足模板复用，不引入任意表达式、代码执行或网络访问。

### 4. 模板上传与资源创建分离

选择：上传只保存模板；实例化只返回文件；用户再使用现有 `task apply`、`solution apply`、`plan apply` 创建资源。

理由：保留 Plan/Apply 和人工审查边界。

### 5. 内置与用户模板统一发现

选择：`GET /api/v1/templates` 返回 `source=builtin|user`；用户模板不能使用内置 ID。

理由：统一的复用入口，同时避免覆盖官方模板。

## Security

- 拒绝绝对路径、`..`、控制字符和超长文件。
- 拒绝明文 Secret 模式，要求 `secret://` 引用。
- 限制文件数量、单文件大小和模板总大小。
- 不执行模板中的代码；Python Solution 仍由现有隔离 Runner 执行。
- 本变更不提供删除模板接口，避免首版引入删除与保留语义。

## Migration Plan

新增 `000008_project_templates` 迁移；旧系统读取不到用户模板，内置模板行为不变。回滚时只删除新表，不影响已有评测资源。

## Open Questions

无。
