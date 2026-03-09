<template>
  <el-card :class="['kpi-card', tone === 'warn' ? 'warn' : '']" shadow="never">
    <div class="kpi-label">{{ label }}</div>
    <div class="kpi-value">{{ value }}</div>
  </el-card>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: string
    tone?: 'default' | 'warn'
  }>(),
  { tone: 'default' }
)
</script>

<style scoped>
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
</style>

