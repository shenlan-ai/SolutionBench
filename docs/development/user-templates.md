# 用户模板库

> 历史迁移说明：通用文件模板已被强类型 SolutionTemplate 与 EvaluationTemplate
> 取代。本文仅用于理解旧模板迁移；新用户流程见
> [公开资源流程](public-process.md)。

用户可以把一组已经验证过的声明式评测资源上传到本地 Platform API，之后在本机复用。该能力是本地模板库，不是插件市场。

## 模板边界

用户模板只能包含：

- Task、Solution、Plan、Rubric、README、示例 CSV 等声明式文件
- 参数定义和 `{{parameter}}` 占位符
- `secret://env/...` 或 `secret://file/...` Secret 引用

用户模板不能：

- 注册新的 ProviderType、TaskKind、Metric 或 Auth Strategy
- 直接执行代码
- 包含明文 Secret
- 覆盖内置模板 ID

Python 代码可以作为一个普通 Solution 文件保存在模板中，但只会在正式 Solution 执行时进入现有隔离 Runner。

## 模板目录

```text
my-ocr-template/
  template.yaml
  task.json
  solution-azure.yaml
  solution-google.yaml
  plan.yaml
  rubric.json
  dataset.example.csv
  README.md
```

`template.yaml`：

```yaml
id: cloud-ocr-local
version: "1"
name: 多厂商 OCR 本地模板
description: Azure、Google 和 AWS OCR 的可复用模板
category: ocr
tags: [ocr, cloud]
parameters:
  - name: azure_endpoint
    description: Azure OCR endpoint
    type: string
    required: true
  - name: aws_region
    description: AWS region
    type: string
    default: ap-southeast-1
```

其他文件中可以引用参数：

```yaml
url: "{{azure_endpoint}}"
region: "{{aws_region}}"
```

## 上传

先启动本地 API：

```powershell
docker compose -f infra/compose.yaml --env-file infra/.env.example up -d --build
```

上传模板：

```powershell
solutionbench template upload .\my-ocr-template
```

幂等规则：

- `(id, version)` 不可重复。
- 相同模板的新修改应使用新版本。
- 内置模板 ID 和 Stage Kit ID 不能使用。

## 查看

查看本地后端中的用户模板：

```powershell
solutionbench template list --remote --source user
solutionbench template show --remote cloud-ocr-local
solutionbench template show --remote --version 1 cloud-ocr-local
```

## 导出

```powershell
solutionbench template export `
  --output .\exported-template `
  --version 1 `
  cloud-ocr-local
```

导出会恢复 `template.yaml` 和所有模板文件，不会自动创建 Task、Solution 或 Plan。

## 实例化

```powershell
solutionbench template instantiate `
  --version 1 `
  --parameters '{"azure_endpoint":"https://example.cognitiveservices.azure.com","aws_region":"ap-southeast-1"}' `
  --output .\generated `
  cloud-ocr-local
```

实例化只生成文件草稿。随后按正常流程应用：

```powershell
solutionbench task apply --file .\generated\task.json
solutionbench solution apply --file .\generated\solution-azure.yaml
solutionbench solution apply --file .\generated\solution-google.yaml
solutionbench plan apply --file .\generated\plan.yaml
```

## 项目导出

`project export` 会包含 `templates/` 目录：

```powershell
solutionbench project export .solutionbench/project
solutionbench project diff .solutionbench/project
solutionbench project sync .solutionbench/project
```

模板只同步缺失的 `(id, version)`；双方内容不同时会报告冲突，不会静默覆盖。

## API

```text
GET    /api/v1/templates
POST   /api/v1/templates
GET    /api/v1/templates/{templateId}
POST   /api/v1/templates/{templateId}/instantiate
```

创建请求：

```json
{
  "id": "cloud-ocr-local",
  "version": "1",
  "name": "多厂商 OCR 本地模板",
  "category": "ocr",
  "parameters": [
    {
      "name": "azure_endpoint",
      "description": "Azure OCR endpoint",
      "type": "string",
      "required": true
    }
  ],
  "files": {
    "README.md": "# OCR template",
    "solution.yaml": "url: {{azure_endpoint}}\n"
  }
}
```

## 安全限制

- 单文件最大 1 MiB。
- 单模板最大 5 MiB。
- 最多 100 个文件。
- 拒绝绝对路径、`..`、符号链接和未知扩展名。
- 拒绝配置文件中的明文 password、secret、api_key 或 token。
- 上传不会执行模板中的任何代码。
