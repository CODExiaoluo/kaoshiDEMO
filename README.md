# 发货数据展示组件（Vue3 / 响应式）

## 技术栈

- **Vue 3**（组合式 API + `<script setup>`）
- **Vite** + **TypeScript**
- **Element Plus**（表格/卡片/抽屉/筛选控件）

## 运行

```bash
npm install
npm run dev
```

构建验证：

```bash
npm run build
```

## 业务设计（面试题对应点）

- **信息层级**：顶部 KPI（规模/风险点）→ 明细（PC 表格 / 移动卡片）
- **跨端适配**：
  - PC（≥1200px）：表格承载多字段对比 + 排序 + 展开更多字段
  - 移动（≤768px）：卡片列表聚焦关键字段，筛选放入 Drawer
- **轻量数据加工**：数值格式化、派生状态（待处理/已回单/已开票）
- **基础交互**：关键词/客户/规格/状态/日期范围筛选；表头排序；悬停提示

## 目录说明

- `src/mocks/shipments.ts`：前端 mock 数据与状态派生逻辑
- `src/components/ShipmentDashboard.vue`：核心响应式展示组件（PC/移动自适配）
- `src/components/dashboard/FilterPanel.vue`：筛选面板（PC/移动复用）
- `src/components/dashboard/KpiCard.vue`：KPI 卡片

## 可扩展方向（加分项）

- **大数据量**：虚拟滚动（如 `el-table-v2` / 虚拟列表）
- **图表联动**：客户 TopN 净重/货款条形图，点击联动筛选
- **分页/懒加载**：后端分页 + 前端缓存筛选条件
