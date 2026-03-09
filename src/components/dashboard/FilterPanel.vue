<template>
  <div class="filter-grid">
    <div class="f">
      <div class="lab">关键词</div>
      <el-input v-model="local.keyword" clearable placeholder="客户/规格/订单/车次/业务员" />
    </div>

    <div class="f">
      <div class="lab">客户</div>
      <el-select v-model="local.customer" clearable filterable placeholder="选择客户">
        <el-option v-for="c in customers" :key="c" :label="c" :value="c" />
      </el-select>
    </div>

    <div class="f">
      <div class="lab">规格</div>
      <el-select v-model="local.model" clearable filterable placeholder="选择规格">
        <el-option v-for="m in models" :key="m" :label="m" :value="m" />
      </el-select>
    </div>

    <div class="f">
      <div class="lab">状态</div>
      <el-select v-model="local.status" clearable placeholder="全部">
        <el-option label="待处理" value="pending" />
        <el-option label="已回单" value="receipted" />
        <el-option label="已开票" value="invoiced" />
      </el-select>
    </div>

    <div class="f wide">
      <div class="lab">日期范围</div>
      <el-date-picker
        v-model="local.dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始"
        end-placeholder="结束"
        style="width: 100%"
      />
    </div>

    <div class="f">
      <div class="lab">排序字段</div>
      <el-select v-model="local.sortBy" placeholder="字段">
        <el-option label="日期" value="date" />
        <el-option label="件数" value="amount" />
        <el-option label="净重" value="netWt" />
        <el-option label="货款" value="prTotal" />
      </el-select>
    </div>

    <div class="f">
      <div class="lab">排序方向</div>
      <el-select v-model="local.sortOrder" placeholder="方向">
        <el-option label="降序" value="desc" />
        <el-option label="升序" value="asc" />
      </el-select>
    </div>

    <div class="f btns">
      <el-button @click="$emit('reset')">重置</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { ShipStatus, ShipmentRow } from '../../mocks/shipments'

type Filters = {
  keyword: string
  customer: string
  model: string
  status: '' | ShipStatus
  dateRange: [Date, Date] | []
  sortBy: keyof ShipmentRow
  sortOrder: 'asc' | 'desc'
}

const props = defineProps<{
  modelValue: Filters
  customers: string[]
  models: string[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: Filters): void
  (e: 'reset'): void
}>()

const local = reactive<Filters>({ ...(props.modelValue as Filters) })

watch(
  () => props.modelValue,
  (v) => Object.assign(local, v),
  { deep: true }
)

watch(
  () => local,
  () => emit('update:modelValue', { ...(local as Filters) }),
  { deep: true }
)
</script>

<style scoped>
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

@media (max-width: 768px) {
  .filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .wide {
    grid-column: span 2;
  }
}
</style>

