export type ShipStatus = 'pending' | 'receipted' | 'invoiced'

export type ShipmentRow = {
  /** 行唯一键（前端 mock 用） */
  key: string
  /** 到货/发货日期：YYYY-MM-DD */
  date: string
  /** 客户 */
  customer: string
  /** 品名（可选） */
  kinds?: string
  /** 规格型号 */
  model?: string
  /** 件数 */
  amount: number
  /** 毛重(kg) */
  weight: number
  /** 扣芯(kg/件)：从截图推导为“每件扣重”，净重 = 毛重 - 数量 × 扣芯 */
  chips: number
  /** 净重(kg) */
  netWt: number
  /** 货款(¥) */
  prTotal: number
  /** 订单号（可选） */
  orderId?: string
  /** 车次（可选） */
  tid?: string
  /** 业务员（可选） */
  sale?: string
  /** 回单（可选） */
  receipt?: boolean | string
  /** 开票/回款（可选） */
  invRec?: boolean | string
  /** 派生状态：待处理/已回单/已开票 */
  status: ShipStatus
  /** 备注（可选；默认收纳到“更多”里） */
  note?: string
}

function toBoolLike(v: any): boolean {
  if (v === true) return true
  const s = String(v ?? '').trim()
  if (!s) return false
  return ['1', 'true', '是', '已', '√', 'y', 'yes'].includes(s.toLowerCase())
}

export function deriveStatus(input: { receipt?: any; invRec?: any }): ShipStatus {
  const invoiced = toBoolLike(input.invRec) || /开票|发票/.test(String(input.invRec ?? ''))
  if (invoiced) return 'invoiced'
  const receipted = toBoolLike(input.receipt) || /回单|签收/.test(String(input.receipt ?? ''))
  if (receipted) return 'receipted'
  return 'pending'
}

/**
 * 根据截图抽取关键字段做前端 mock：
 * - 保留：客户/日期/规格/件数/毛重净重/扣芯/货款/回单开票状态
 * - 舍弃：内部ID、冗余字段等
 */
export const mockShipments: ShipmentRow[] = [
  // —— 以下 mock 尽量贴合你截图里“安徽恩诺 1-5 周”那张表的数值与逻辑 ——
  // 截图关键推导：净重 = 毛重 - 数量 × 扣芯（扣芯为 kg/件，常见为 0.3 / 0.4 / 0.5 / 0.6）
  makeRow({
    key: 'C1-1',
    date: '2026-03-01',
    customer: '客户01（脱敏）',
    kinds: '抗氧',
    model: '抗氧20#',
    amount: 4,
    weight: 4343,
    chips: 0,
    receipt: '否',
    invRec: '',
    sale: '张*',
    tid: 'T-001',
  }),
  makeRow({
    key: 'C1-2',
    date: '2026-03-01',
    customer: '客户01（脱敏）',
    kinds: '抗氧',
    model: '抗氧24#',
    amount: 6,
    weight: 5734,
    chips: 0,
    receipt: '否',
    invRec: '',
    sale: '张*',
    tid: 'T-001',
  }),

  makeRow({
    key: 'C2-1',
    date: '2026-03-02',
    customer: '客户02（脱敏）',
    kinds: '圆钢',
    model: 'Φ18',
    amount: 80,
    weight: 3976.1,
    chips: 0.45,
    receipt: '已回单',
    invRec: '',
    sale: '李*',
    tid: 'T-002',
  }),
  makeRow({
    key: 'C2-2',
    date: '2026-03-02',
    customer: '客户02（脱敏）',
    kinds: '定尺',
    model: '3×300',
    amount: 120,
    weight: 5707.1,
    chips: 0.45,
    receipt: '已回单',
    invRec: '',
    sale: '李*',
    tid: 'T-002',
  }),

  makeRow({
    key: 'C3-1',
    date: '2026-03-03',
    customer: '客户03（脱敏）',
    kinds: '网片',
    model: '30×Φ4.0',
    amount: 10,
    weight: 10750,
    chips: 0.5,
    receipt: '',
    invRec: '',
    sale: '王*',
    tid: 'T-003',
  }),

  makeRow({
    key: 'C4-1',
    date: '2026-03-03',
    customer: '客户04（脱敏）',
    kinds: '阻燃',
    model: '阻燃Φ6',
    amount: 72,
    weight: 2605.1,
    chips: 0.4,
    receipt: '是',
    invRec: '否',
    sale: '王*',
    tid: 'T-004',
  }),
  makeRow({
    key: 'C4-2',
    date: '2026-03-03',
    customer: '客户04（脱敏）',
    kinds: '圆钢',
    model: 'Φ12',
    amount: 48,
    weight: 2206.3,
    chips: 0.4,
    receipt: '是',
    invRec: '否',
    sale: '王*',
    tid: 'T-004',
  }),
  makeRow({
    key: 'C4-3',
    date: '2026-03-03',
    customer: '客户04（脱敏）',
    kinds: '定尺',
    model: '70#',
    amount: 168,
    weight: 3360,
    chips: 0.3,
    receipt: '是',
    invRec: '否',
    sale: '王*',
    tid: 'T-004',
  }),
  makeRow({
    key: 'C4-4',
    date: '2026-03-03',
    customer: '客户04（脱敏）',
    kinds: '阻燃',
    model: '阻燃90#',
    amount: 112,
    weight: 2240,
    chips: 0.5,
    receipt: '是',
    invRec: '否',
    sale: '王*',
    tid: 'T-004',
  }),

  makeRow({
    key: 'C5-1',
    date: '2026-03-04',
    customer: '客户05（脱敏）',
    kinds: '定尺',
    model: '60#',
    amount: 100,
    weight: 2000,
    chips: 0.3,
    receipt: '',
    invRec: '',
    sale: '赵*',
    tid: 'T-005',
  }),
  makeRow({
    key: 'C5-2',
    date: '2026-03-04',
    customer: '客户05（脱敏）',
    kinds: '抗氧',
    model: '抗氧16#',
    amount: 6,
    weight: 5705,
    chips: 0,
    receipt: '',
    invRec: '',
    sale: '赵*',
    tid: 'T-005',
  }),
  makeRow({
    key: 'C5-3',
    date: '2026-03-04',
    customer: '客户05（脱敏）',
    kinds: '抗氧',
    model: '抗氧20#',
    amount: 1,
    weight: 1058,
    chips: 0,
    receipt: '',
    invRec: '',
    sale: '赵*',
    tid: 'T-005',
  }),

  makeRow({
    key: 'C6-1',
    date: '2026-03-04',
    customer: '客户06（脱敏）',
    kinds: '圆钢',
    model: 'Φ24',
    amount: 3,
    weight: 3119,
    chips: 0,
    receipt: '已回单',
    invRec: '否',
    sale: '钱*',
    tid: 'T-006',
  }),
  makeRow({
    key: 'C6-2',
    date: '2026-03-04',
    customer: '客户06（脱敏）',
    kinds: '圆钢',
    model: 'Φ10',
    amount: 24,
    weight: 1004.5,
    chips: 0.3,
    receipt: '已回单',
    invRec: '否',
    sale: '钱*',
    tid: 'T-006',
  }),
  makeRow({
    key: 'C6-3',
    date: '2026-03-04',
    customer: '客户06（脱敏）',
    kinds: '圆钢',
    model: 'Φ12',
    amount: 40,
    weight: 1967.4,
    chips: 0.3,
    receipt: '已回单',
    invRec: '否',
    sale: '钱*',
    tid: 'T-006',
  }),
  makeRow({
    key: 'C6-4',
    date: '2026-03-04',
    customer: '客户06（脱敏）',
    kinds: '组合',
    model: 'Φ12组合',
    amount: 32,
    weight: 1859.7,
    chips: 0,
    receipt: '已回单',
    invRec: '否',
    sale: '钱*',
    tid: 'T-006',
  }),
  makeRow({
    key: 'C6-5',
    date: '2026-03-04',
    customer: '客户06（脱敏）',
    kinds: '组合',
    model: 'Φ15组合',
    amount: 16,
    weight: 924.1,
    chips: 0,
    receipt: '已回单',
    invRec: '否',
    sale: '钱*',
    tid: 'T-006',
  }),

  makeRow({
    key: 'C7-1',
    date: '2026-03-05',
    customer: '客户07（脱敏）',
    kinds: '木方',
    model: '2cm',
    amount: 60,
    weight: 1500,
    chips: 0.6,
    receipt: '',
    invRec: '',
    sale: '孙*',
    tid: 'T-007',
  }),

  makeRow({
    key: 'C8-1',
    date: '2026-03-05',
    customer: '客户08（脱敏）',
    kinds: '圆钢',
    model: 'Φ8',
    amount: 80,
    weight: 3542.8,
    chips: 0.3,
    receipt: '是',
    invRec: '是',
    sale: '周*',
    tid: 'T-008',
  }),
  makeRow({
    key: 'C8-2',
    date: '2026-03-05',
    customer: '客户08（脱敏）',
    kinds: '圆钢',
    model: 'Φ10',
    amount: 100,
    weight: 4788.8,
    chips: 0.3,
    receipt: '是',
    invRec: '是',
    sale: '周*',
    tid: 'T-008',
  }),
  makeRow({
    key: 'C8-3',
    date: '2026-03-05',
    customer: '客户08（脱敏）',
    kinds: '圆钢',
    model: 'Φ12',
    amount: 40,
    weight: 2029,
    chips: 0.3,
    receipt: '是',
    invRec: '是',
    sale: '周*',
    tid: 'T-008',
  }),
  makeRow({
    key: 'C8-4',
    date: '2026-03-05',
    customer: '客户08（脱敏）',
    kinds: '圆钢',
    model: 'Φ16',
    amount: 100,
    weight: 5009.1,
    chips: 0.3,
    receipt: '是',
    invRec: '是',
    sale: '周*',
    tid: 'T-008',
  }),

  makeRow({
    key: 'C9-1',
    date: '2026-03-05',
    customer: '客户09（脱敏）',
    kinds: '木方',
    model: '12cm',
    amount: 504,
    weight: 6137.9,
    chips: 0.3,
    receipt: '',
    invRec: '',
    sale: '吴*',
    tid: 'T-009',
  }),

  makeRow({
    key: 'C10-1',
    date: '2026-03-05',
    customer: '客户10（脱敏）',
    kinds: '阻燃',
    model: '阻燃120#',
    amount: 448,
    weight: 8960,
    chips: 0.3,
    receipt: '是',
    invRec: '否',
    sale: '郑*',
    tid: 'T-010',
  }),
  makeRow({
    key: 'C10-2',
    date: '2026-03-05',
    customer: '客户10（脱敏）',
    kinds: '阻燃',
    model: '阻燃160#',
    amount: 360,
    weight: 9000,
    chips: 0.3,
    receipt: '是',
    invRec: '否',
    sale: '郑*',
    tid: 'T-010',
  }),
  makeRow({
    key: 'C10-3',
    date: '2026-03-05',
    customer: '客户10（脱敏）',
    kinds: '阻燃',
    model: '阻燃300#',
    amount: 378,
    weight: 5169.6,
    chips: 0.3,
    receipt: '是',
    invRec: '否',
    sale: '郑*',
    tid: 'T-010',
  }),
  makeRow({
    key: 'C10-4',
    date: '2026-03-05',
    customer: '客户10（脱敏）',
    kinds: '阻燃',
    model: '阻燃40#',
    amount: 168,
    weight: 4200,
    chips: 0.3,
    receipt: '是',
    invRec: '否',
    sale: '郑*',
    tid: 'T-010',
  }),
  makeRow({
    key: 'C10-5',
    date: '2026-03-05',
    customer: '客户10（脱敏）',
    kinds: '阻燃',
    model: '阻燃60#',
    amount: 29,
    weight: 725,
    chips: 0.3,
    receipt: '是',
    invRec: '否',
    sale: '郑*',
    tid: 'T-010',
  }),
]

function round1(n: number) {
  return Math.round(n * 10) / 10
}

function moneyFromNet(netKg: number, pricePerTon: number) {
  // 货款 ≈ 吨数 * 单价（这里用轻量 mock：单价区间约 3800~4200 元/吨）
  return Math.round((netKg / 1000) * pricePerTon)
}

function pickPrice(model: string) {
  // 简单规则：阻燃/抗氧略高；其余基准价
  if (/阻燃/.test(model)) return 4150
  if (/抗氧/.test(model)) return 4100
  return 3950
}

function makeRow(input: Omit<ShipmentRow, 'netWt' | 'prTotal' | 'status'>): ShipmentRow {
  const net = round1(Number(input.weight) - Number(input.amount) * Number(input.chips))
  const pr = moneyFromNet(net, pickPrice(String(input.model ?? '')))
  const status = deriveStatus({ receipt: input.receipt, invRec: input.invRec })
  return {
    ...input,
    netWt: net,
    prTotal: pr,
    status,
  }
}

