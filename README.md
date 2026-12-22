# 销售绩效协议

在 Evidence 桌面端打开本仓库根目录。

使用 Node.js 22.22.2 或更高的 22.x 版本和 npm。在本仓库根目录运行以下命令。安装脚本从 npm 获取 `.evidence-cli-version` 指定的精确版本，连同当前平台的 oasdiff 一起装入 `.evidence-cli/`。请核对打印的版本。安装失败时先检查该版本是否已发布，再检查是否允许安装可选依赖。

```sh
scripts/install-evidence
scripts/evidence --version
```

## 业务背景

销售经理和一线销售在年初签署《年度销售绩效承诺书》，分别确认全年的签约目标和各季度的签约目标。客户拜访帮助销售发现和跟进商机，但这个案例的 KPI 只计实际签约。签约后，销售在 CRM 中登记一份不可变的《大客户签约凭证》，首季和年度考核都能引用它，无须再录一次。季度锁账之前，销售经理必须先核验这份凭证。

## 核心建模模式

| 参与方   | 权责与凭证                                                   |
| -------- | ------------------------------------------------------------ |
| 销售经理 | 下达年度与季度指标，核验送审的签约凭证并签发季度复核回执。   |
| 一线销售 | 签认目标、登记签约凭证、申请季度复核，在复核完成后确认锁账。 |

在 `credit-quarter-and-year` 中，年度与首季各要求至少完成一次大客户签约。

1. 一线销售分别签发年度与季度指标确认，各自记录对应的指标申请编号。
2. 一线销售向 `/performance-agreements/{contractId}/confirmations/achievements` 登记商机 `key-account-opportunity-001` 的签约凭证。`request_ids` 指定共同核销的申请，服务端归档 `quarter_confirmation_id` 和 `annual_confirmation_id`。两个考核期都能追溯到同一份凭证。
3. 两个完成规则各自核对申请、指标确认、考核窗口和不同商机的数量。确认编号不匹配的凭证不能计入目标，同一考核期内也不能重复计入同一商机。
4. 验收反例 `unreviewed-lock` 会跳过季度复核直接请求锁账，预期由 `rule.review-before-lock` 拒绝并返回 HTTP 409。正常流程中，销售经理核验凭证并签发复核回执，一线销售再把该回执编号归档到锁账记录。

## 产物流转与探索入口

- [完整故事报告](.evidence/stories/story.md) · [OpenAPI 3.1 契约](.evidence/delivery/release/openapi.json) · [HTTP 验收计划](.evidence/acceptance/evidence-acceptance.json)

## 运行案例

在仓库根目录运行以下命令。

```sh
scripts/evidence check --workspace . --scope 74f8c0ab-3650-5e30-9442-246de9b6f9d3
scripts/evidence story --workspace . --flow credit-quarter-and-year
scripts/evidence export --workspace . --verify
node --test scripts/model.test.mjs
```

## 在桌面端体验

打开 `.`，按 `Cmd/Ctrl+3` 进入业务流。播放 `credit-quarter-and-year`，从季度和年度两处定位同一份签约凭证。用 What-If 探索输入不满足规则的情况：例如选中「季度复核回执」，设想经理错过复核截止时间，查看后续锁账是否还能推进。
