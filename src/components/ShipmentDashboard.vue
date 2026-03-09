<template>
  <section class="wrap">
    <header class="topbar">
      <div class="title">
        <div class="h1">发货数据看板</div>
        <div class="sub">PC：表格对比 · 移动：卡片阅读 · 支持筛选/排序</div>
      </div>

      <div class="actions">
        <el-button v-if="isMobile" type="primary" plain @click="drawerOpen = true">
          筛选/排序
        </el-button>
        <el-button type="default" @click="resetFilters">重置</el-button>
      </div>
    </header>

    <!-- KPI 概览：快速把“规模/风险点”突出出来 -->
    <div class="kpi">
      <KpiCard label="总条数" :value="String(kpi.totalRows)" />
      <KpiCard label="总件数" :value="formatInt(kpi.totalAmount)" />
      <KpiCard label="毛重(kg)" :value="formatNum(kpi.totalWeight)" />
      <KpiCard label="净重(kg)" :value="formatNum(kpi.totalNetWt)" />
      <KpiCard label="总货款(¥)" :value="formatMoney(kpi.totalPrTotal)" />
      <KpiCard label="待处理" :value="String(kpi.pendingCount)" tone="warn" />
    </div>

    <!-- 按客户小计：呼应截图右侧的小计列，帮助快速对比“谁的量最大/谁待处理最多” -->
    <el-card class="summary" shadow="never">
      <div class="summary-head">
        <div class="summary-title">客户小计</div>
        <div class="summary-sub">按净重排序（基于当前筛选结果）</div>
      </div>

      <el-table v-if="!isMobile" :data="customerSummary" stripe border height="220">
        <el-table-column prop="customer" label="客户" min-width="180" />
        <el-table-column prop="rows" label="条数" width="80" align="right" />
        <el-table-column prop="amount" label="件数" width="100" align="right">
          <template #default="{ row }">{{ formatInt(row.amount) }}</template>
        </el-table-column>
        <el-table-column prop="netWt" label="净重(kg)" width="120" align="right">
          <template #default="{ row }">{{ formatNum(row.netWt) }}</template>
        </el-table-column>
        <el-table-column prop="prTotal" label="货款(¥)" width="140" align="right">
          <template #default="{ row }">{{ formatMoney(row.prTotal) }}</template>
        </el-table-column>
        <el-table-column prop="pending" label="待处理" width="90" align="right" />
      </el-table>

      <div v-else class="summary-cards">
        <div v-for="c in customerSummary" :key="c.customer" class="summary-card">
          <div class="sc-top">
            <div class="sc-name ellipsis">{{ c.customer }}</div>
            <el-tag :type="c.pending > 0 ? 'warning' : 'success'" effect="light">
              {{ c.pending > 0 ? `待处理 ${c.pending}` : '已处理' }}
            </el-tag>
          </div>
          <div class="sc-grid">
            <div class="sc-item"><span>条数</span><b>{{ c.rows }}</b></div>
            <div class="sc-item"><span>件数</span><b>{{ formatInt(c.amount) }}</b></div>
            <div class="sc-item"><span>净重</span><b>{{ formatNum(c.netWt) }}kg</b></div>
            <div class="sc-item"><span>货款</span><b>{{ formatMoney(c.prTotal) }}</b></div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- PC：筛选面板 -->
    <el-card v-if="!isMobile" class="filters" shadow="never">
      <FilterPanel
        v-model="filters"
        :customers="customerOptions"
        :models="modelOptions"
        @reset="resetFilters"
      />
    </el-card>

    <!-- Mobile：抽屉筛选 -->
    <el-drawer v-model="drawerOpen" title="筛选 / 排序" size="92%">
      <FilterPanel
        v-model="filters"
        :customers="customerOptions"
        :models="modelOptions"
        @reset="resetFilters"
      />
      <div class="drawer-actions">
        <el-button type="primary" style="width: 100%" @click="drawerOpen = false">应用</el-button>
      </div>
    </el-drawer>

    <!-- 主体：PC 表格 / Mobile 卡片 -->
    <el-card v-if="!isMobile" class="table-card" shadow="never">
      <el-table
        :data="sortedRows"
        height="560"
        stripe
        border
        @sort-change="onSortChange"
      >
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="expand">
              <div class="kv"><span>订单号</span><b>{{ row.orderId || '-' }}</b></div>
              <div class="kv"><span>车次</span><b>{{ row.tid || '-' }}</b></div>
              <div class="kv"><span>业务员</span><b>{{ row.sale || '-' }}</b></div>
              <div class="kv"><span>备注</span><b class="muted">{{ row.note || '—' }}</b></div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="date" label="日期" min-width="120" sortable="custom" />
        <el-table-column prop="customer" label="客户" min-width="180">
          <template #default="{ row }">
            <el-tooltip :content="row.customer" placement="top" :show-after="300">
              <span class="ellipsis">{{ row.customer }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column prop="kinds" label="品名" min-width="110" />
        <el-table-column prop="model" label="规格" min-width="120" />
        <el-table-column prop="amount" label="件数" min-width="90" align="right" sortable="custom">
          <template #default="{ row }">{{ formatInt(row.amount) }}</template>
        </el-table-column>
        <el-table-column prop="netWt" label="净重(kg)" min-width="110" align="right" sortable="custom">
          <template #default="{ row }">{{ formatNum(row.netWt) }}</template>
        </el-table-column>
        <el-table-column prop="chips" label="扣芯(kg/件)" min-width="110" align="right">
          <template #default="{ row }">{{ formatNum(row.chips) }}</template>
        </el-table-column>
        <el-table-column prop="prTotal" label="货款(¥)" min-width="120" align="right" sortable="custom">
          <template #default="{ row }">{{ formatMoney(row.prTotal) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" min-width="110" fixed="right">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" effect="light">
              {{ statusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <div class="hint">提示：点左侧展开查看更多字段；点击表头可排序（日期/件数/净重/货款）。</div>
        <div class="count">当前：{{ sortedRows.length }} 条</div>
      </div>
    </el-card>

    <div v-else class="cards">
      <el-empty v-if="sortedRows.length === 0" description="暂无匹配数据" />
      <el-card v-for="row in sortedRows" :key="row.key" class="card" shadow="never">
        <div class="card-top">
          <div class="card-title">
            <div class="c1 ellipsis">{{ row.customer || '未知客户' }}</div>
            <div class="c2">{{ row.date || '-' }}</div>
          </div>
          <el-tag :type="statusTagType(row.status)" effect="light">
            {{ statusText(row.status) }}
          </el-tag>
        </div>

        <div class="card-mid">
          <div class="chip"><span>规格</span><b>{{ row.model || '-' }}</b></div>
          <div class="chip"><span>品名</span><b>{{ row.kinds || '-' }}</b></div>
          <div class="chip"><span>净重</span><b>{{ formatNum(row.netWt) }} kg</b></div>
          <div class="chip"><span>货款</span><b>{{ formatMoney(row.prTotal) }}</b></div>
        </div>

        <details class="more">
          <summary>更多</summary>
          <div class="more-grid">
            <div class="kv"><span>件数</span><b>{{ formatInt(row.amount) }}</b></div>
            <div class="kv"><span>毛重</span><b>{{ formatNum(row.weight) }}</b></div>
            <div class="kv"><span>扣芯</span><b>{{ formatNum(row.chips) }} kg/件</b></div>
            <div class="kv"><span>扣重</span><b>{{ formatNum(row.amount * row.chips) }} kg</b></div>
            <div class="kv"><span>订单</span><b class="muted">{{ row.orderId || '—' }}</b></div>
          </div>
        </details>
      </el-card>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import type { ShipStatus, ShipmentRow } from '../mocks/shipments'
import { mockShipments } from '../mocks/shipments'
import FilterPanel from './dashboard/FilterPanel.vue'
import KpiCard from './dashboard/KpiCard.vue'

const props = withDefaults(defineProps<{ rows?: ShipmentRow[] }>(), {
  rows: () => mockShipments,
})

const drawerOpen = ref(false)
const isMobile = ref(false)

function updateIsMobile() {
  isMobile.value = window.innerWidth <= 768
}

onMounted(() => {
  updateIsMobile()
  window.addEventListener('resize', updateIsMobile, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateIsMobile)
})

/** 筛选/排序（面试加分项） */
const filters = reactive({
  keyword: '',
  customer: '',
  model: '',
  status: '' as '' | ShipStatus,
  dateRange: [] as [Date, Date] | [],
  sortBy: 'date' as keyof ShipmentRow,
  sortOrder: 'desc' as 'asc' | 'desc',
})

function resetFilters() {
  filters.keyword = ''
  filters.customer = ''
  filters.model = ''
  filters.status = ''
  filters.dateRange = []
  filters.sortBy = 'date'
  filters.sortOrder = 'desc'
}

const customerOptions = computed(() => unique(props.rows.map(r => r.customer).filter(Boolean)))
const modelOptions = computed(() => unique(props.rows.map(r => r.model || '').filter(Boolean)))

const filteredRows = computed(() => {
  const kw = filters.keyword.trim().toLowerCase()
  const [d0, d1] = (filters.dateRange as any) ?? []
  const start = d0 instanceof Date ? d0.getTime() : null
  const end = d1 instanceof Date ? d1.getTime() : null

  return props.rows.filter(r => {
    if (filters.customer && r.customer !== filters.customer) return false
    if (filters.model && (r.model || '') !== filters.model) return false
    if (filters.status && r.status !== filters.status) return false

    if (start && end) {
      const t = Date.parse(r.date)
      if (Number.isFinite(t) && (t < start || t > end)) return false
    }

    if (kw) {
      const hay = `${r.customer} ${r.model} ${r.kinds} ${r.orderId} ${r.tid} ${r.sale}`.toLowerCase()
      if (!hay.includes(kw)) return false
    }
    return true
  })
})

const sortedRows = computed(() => {
  const list = filteredRows.value.slice()
  const { sortBy, sortOrder } = filters
  const dir = sortOrder === 'asc' ? 1 : -1

  list.sort((a: any, b: any) => {
    const va = a[sortBy]
    const vb = b[sortBy]
    if (sortBy === 'date') return (Date.parse(va) - Date.parse(vb)) * dir
    const na = Number(va),
      nb = Number(vb)
    if (Number.isFinite(na) && Number.isFinite(nb)) return (na - nb) * dir
    return String(va ?? '').localeCompare(String(vb ?? '')) * dir
  })
  return list
})

function onSortChange(e: any) {
  if (!e?.prop) return
  filters.sortBy = e.prop
  filters.sortOrder = e.order === 'ascending' ? 'asc' : 'desc'
}

/** KPI（派生数据：体现 computed 的使用） */
const kpi = computed(() => {
  const list = filteredRows.value
  return {
    totalRows: list.length,
    totalAmount: sum(list, r => r.amount),
    totalWeight: sum(list, r => r.weight),
    totalNetWt: sum(list, r => r.netWt),
    totalPrTotal: sum(list, r => r.prTotal),
    pendingCount: list.filter(r => r.status === 'pending').length,
  }
})

const customerSummary = computed(() => {
  const map = new Map<
    string,
    { customer: string; rows: number; amount: number; netWt: number; prTotal: number; pending: number }
  >()
  for (const r of filteredRows.value) {
    const cur =
      map.get(r.customer) ??
      { customer: r.customer, rows: 0, amount: 0, netWt: 0, prTotal: 0, pending: 0 }
    cur.rows += 1
    cur.amount += safeNum(r.amount)
    cur.netWt += safeNum(r.netWt)
    cur.prTotal += safeNum(r.prTotal)
    if (r.status === 'pending') cur.pending += 1
    map.set(r.customer, cur)
  }
  return Array.from(map.values())
    .sort((a, b) => b.netWt - a.netWt)
    .slice(0, 10)
})

/** UI 文案/样式映射 */
function statusText(s: ShipStatus) {
  if (s === 'invoiced') return '已开票'
  if (s === 'receipted') return '已回单'
  return '待处理'
}
function statusTagType(s: ShipStatus) {
  if (s === 'invoiced') return 'success'
  if (s === 'receipted') return 'info'
  return 'warning'
}

/** 工具函数（格式化/求和/去重） */
function safeNum(v: any): number {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}
function sum<T>(arr: T[], pick: (x: T) => number) {
  return arr.reduce((acc, x) => acc + safeNum(pick(x)), 0)
}
function unique(arr: string[]) {
  return Array.from(new Set(arr))
}
function formatInt(n: any) {
  return Math.round(safeNum(n)).toLocaleString('zh-CN')
}
function formatNum(n: any) {
  return safeNum(n).toLocaleString('zh-CN', { maximumFractionDigits: 1 })
}
function formatMoney(n: any) {
  return safeNum(n).toLocaleString('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    maximumFractionDigits: 0,
  })
}
</script>

<style scoped>
.wrap {
  padding: 16px;
  background: #f6f8fb;
  min-height: 100vh;
  color: #1f2328;
}

.topbar {
  display: flex;
  gap: 12px;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 12px;
}
.title .h1 {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.2px;
}
.title .sub {
  margin-top: 4px;
  font-size: 12px;
  color: #6b7280;
}
.actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.kpi {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  margin: 12px 0;
}
.kpi-card {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}
.kpi-card.warn {
  border-color: #fde68a;
  background: #fffbeb;
}
.kpi-label {
  font-size: 12px;
  color: #6b7280;
}
.kpi-value {
  margin-top: 6px;
  font-size: 18px;
  font-weight: 900;
}

.filters {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  margin-bottom: 12px;
}

.summary {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  margin-bottom: 12px;
}
.summary-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}
.summary-title {
  font-weight: 900;
}
.summary-sub {
  font-size: 12px;
  color: #6b7280;
}
.summary-cards {
  display: grid;
  gap: 10px;
}
.summary-card {
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 12px;
  padding: 10px;
}
.sc-top {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}
.sc-name {
  font-weight: 900;
}
.sc-grid {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.sc-item {
  display: flex;
  justify-content: space-between;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 8px 10px;
}
.sc-item span {
  color: #6b7280;
  font-size: 12px;
}
.sc-item b {
  font-weight: 900;
}

.table-card {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}
.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  color: #6b7280;
  font-size: 12px;
}
.hint {
  max-width: 70%;
}
.count {
  font-weight: 700;
  color: #374151;
}
.ellipsis {
  display: inline-block;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.expand {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 16px;
  padding: 10px 6px;
}
.kv {
  display: flex;
  gap: 10px;
  align-items: baseline;
}
.kv span {
  width: 64px;
  color: #6b7280;
  font-size: 12px;
}
.kv b {
  color: #111827;
  font-weight: 800;
}
.muted {
  color: #6b7280;
  font-weight: 600;
}

.cards {
  display: grid;
  gap: 10px;
}
.card {
  border-radius: 14px;
  border: 1px solid #e5e7eb;
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 10px;
}
.card-title .c1 {
  font-weight: 900;
  font-size: 14px;
}
.card-title .c2 {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}
.card-mid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.chip {
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
.chip span {
  color: #6b7280;
  font-size: 12px;
}
.chip b {
  font-weight: 900;
}

.more {
  margin-top: 10px;
}
.more summary {
  cursor: pointer;
  color: #374151;
  font-weight: 800;
  user-select: none;
}
.more-grid {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.f .lab {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 6px;
  font-weight: 700;
}
.wide {
  grid-column: span 2;
}
.btns {
  display: flex;
  align-items: flex-end;
}
.drawer-actions {
  padding-top: 12px;
}

@media (max-width: 768px) {
  .wrap {
    padding: 12px;
  }
  .kpi {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .hint {
    display: none;
  }
}
</style>

