# Design

## Context

当前 10 个 GPT 渠道方案源自 http-json@2；OpenAI 模板最新修订为3，执行器始终 JSON 序列化映射输入，且空系统提示词触发分类兜底。Secret 文件已包含完整 Bearer 值，直接作为 OpenAI api_key 会重复前缀。

## Goals / Non-Goals

**Goals:** 以通用 OpenAI 模板复用接口能力，固定渠道、模型、原始问题、text 输出与单题计划，提供真实部署与本地无费用验证。

**Non-Goals:** 不删除历史资源、不修改渠道状态/权限、不更换模型、不创建定时任务、不自动执行新计划、不修改前端布局或公共 REST 结构。

## Decisions

1. 发布 openai-compatible-chat@4，继承3的所有参数与默认值，仅新增高级 user_content_format（json/text，默认json）。不修改1/2/3的内容与Hash，也不为每个渠道复制模板。
2. 原文模式严格要求映射结果为唯一 input 字符串；JSON模式完全保留原有包装。拒绝通过全局自动解包改变分类等既有请求。
3. 区分缺省系统提示词与显式空字符串：缺省保留历史兜底，显式空不发送system。response_format 使用 {"type":"text"}，避免JSON约束。
4. 新 Secret 文件从同目录现有完整 Authorization 在内存中去掉 Bearer 前缀；旧文件保留。仅部署同权限原始key，不输出值，不查询或创建生产Token。
5. 新建10个方案与新计划v3，复用单题DatasetVersion与五个公式绑定。使用 MCP tools/list 发现及 plan_change/apply_change，按返回ID回读，不手工写数据库。
6. 本地 httptest 验证准确请求、一次Bearer、零重试、原文映射与旧配置兼容；本次不产生新渠道成绩。重新部署API/Worker使模板和执行器同时生效。

## Risks / Trade-offs

渠道禁用或模型不支持仍会真实失败；单题错误率只为0/1。模板默认温度0及max_tokens1024保留并明确记录。配置校验与本地模拟不等于真实渠道通过。仓库全量verify的既有失败必须如实记录。
