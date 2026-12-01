<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { useDemoStore } from '@/stores/useDemoStore';

const props = defineProps<{
  option: EChartsOption;
  height?: string;
  ariaLabel?: string;
}>();

const chartEl = ref<HTMLDivElement | null>(null);
let chartInstance: echarts.ECharts | null = null;
const demo = useDemoStore();

function renderChart() {
  if (!chartEl.value) return;
  if (!chartInstance) {
    chartInstance = echarts.init(chartEl.value);
  }
  chartInstance.setOption(props.option, true);
}

function handleResize() {
  chartInstance?.resize();
}

onMounted(() => {
  renderChart();
  window.addEventListener('resize', handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize);
  chartInstance?.dispose();
  chartInstance = null;
});

watch(() => props.option, renderChart, { deep: true });
watch(() => demo.theme, () => {
  chartInstance?.resize();
});
</script>

<template>
  <div
    ref="chartEl"
    role="img"
    :aria-label="ariaLabel || 'Operational data chart'"
    class="w-full"
    :style="{ height: height || '260px' }"
  />
</template>
