# 专题源(topic source)

每个学科一个 JSON,字段:`topicId/title/aliases/kind/summary/variants/appliesTo/platforms/prereq/usedBy/sourceRefs/verified`。
- `sourceRefs` 必须是站内可达路由(可带锚点);`verified.level` 分 principle/calculated/simulated/compiled/target。
- `prereq` 与 `usedBy` 用于构建先修图;禁止环。
- 页面展示与搜索索引可从本目录生成;当前先交付 C 与嵌入式两组最小源,其余学科按同一 schema 补。
