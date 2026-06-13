import { describe, it, expect, vi } from 'vitest'
import {
  reorderArray,
  moveRule,
  updatePriorities,
  exportDraftsToJson,
  validateImportData,
  prepareImportDrafts,
  resolveNameConflict,
  generateTimestampSuffix,
} from '../src/utils'

function createMockRule(id, priority) {
  return {
    id,
    name: `规则 ${id}`,
    priority,
    conditionGroups: [
      {
        id: `g-${id}`,
        logic: 'AND',
        conditions: [
          { id: `c-${id}`, field: 'amount', operator: 'gt', value: '1000' },
        ],
      },
    ],
    action: { type: 'escalate', approvalLevel: 'level2' },
  }
}

function createMockDraft(name) {
  return {
    id: Date.now().toString() + Math.random(),
    name,
    rules: [createMockRule('1', 0)],
    testData: {
      amount: 5000,
      department: 'tech',
      applicant: '张三',
      leaveDays: 3,
      leaveType: 'annual',
      projectLevel: 'A',
      isOverseas: false,
      expenseType: 'travel',
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
}

describe('拖拽排序功能测试', () => {
  it('reorderArray 能正确重排数组元素', () => {
    const arr = ['A', 'B', 'C', 'D', 'E']
    const result = reorderArray(arr, 0, 3)
    expect(result).toEqual(['B', 'C', 'D', 'A', 'E'])
  })

  it('reorderArray 首尾位置不变时返回原数组', () => {
    const arr = ['A', 'B', 'C']
    const result = reorderArray(arr, 1, 1)
    expect(result).toEqual(['A', 'B', 'C'])
  })

  it('updatePriorities 能正确更新 priority 字段', () => {
    const rules = [
      createMockRule('A', 5),
      createMockRule('B', 3),
      createMockRule('C', 9),
    ]
    const result = updatePriorities(rules)
    expect(result[0].priority).toBe(0)
    expect(result[1].priority).toBe(1)
    expect(result[2].priority).toBe(2)
    expect(result[0].id).toBe('A')
    expect(result[1].id).toBe('B')
    expect(result[2].id).toBe('C')
  })

  it('拖拽排序后 rules 数组顺序与新位置对应', () => {
    const rules = [
      createMockRule('rule-1', 0),
      createMockRule('rule-2', 1),
      createMockRule('rule-3', 2),
      createMockRule('rule-4', 3),
    ]

    const result = moveRule(rules, 2, 0)

    expect(result[0].id).toBe('rule-3')
    expect(result[1].id).toBe('rule-1')
    expect(result[2].id).toBe('rule-2')
    expect(result[3].id).toBe('rule-4')

    expect(result[0].priority).toBe(0)
    expect(result[1].priority).toBe(1)
    expect(result[2].priority).toBe(2)
    expect(result[3].priority).toBe(3)
  })

  it('从底部拖拽到顶部', () => {
    const rules = [
      createMockRule('R1', 0),
      createMockRule('R2', 1),
      createMockRule('R3', 2),
    ]

    const result = moveRule(rules, 2, 0)

    expect(result.map(r => r.id)).toEqual(['R3', 'R1', 'R2'])
    expect(result.map(r => r.priority)).toEqual([0, 1, 2])
  })

  it('从顶部拖拽到底部', () => {
    const rules = [
      createMockRule('R1', 0),
      createMockRule('R2', 1),
      createMockRule('R3', 2),
    ]

    const result = moveRule(rules, 0, 2)

    expect(result.map(r => r.id)).toEqual(['R2', 'R3', 'R1'])
    expect(result.map(r => r.priority)).toEqual([0, 1, 2])
  })

  it('中间位置拖拽', () => {
    const rules = [
      createMockRule('R1', 0),
      createMockRule('R2', 1),
      createMockRule('R3', 2),
      createMockRule('R4', 3),
      createMockRule('R5', 4),
    ]

    const result = moveRule(rules, 1, 3)

    expect(result.map(r => r.id)).toEqual(['R1', 'R3', 'R4', 'R2', 'R5'])
    expect(result.map(r => r.priority)).toEqual([0, 1, 2, 3, 4])
  })

  it('拖拽排序不修改原数组', () => {
    const rules = [
      createMockRule('R1', 0),
      createMockRule('R2', 1),
    ]
    const originalIds = [...rules.map(r => r.id)]
    const originalPriorities = [...rules.map(r => r.priority)]

    moveRule(rules, 0, 1)

    expect(rules.map(r => r.id)).toEqual(originalIds)
    expect(rules.map(r => r.priority)).toEqual(originalPriorities)
  })
})

describe('导出 JSON 功能测试', () => {
  it('exportDraftsToJson 输出结构完整', () => {
    const drafts = [
      createMockDraft('草稿A'),
      createMockDraft('草稿B'),
    ]

    const jsonStr = exportDraftsToJson(drafts)
    const data = JSON.parse(jsonStr)

    expect(data.version).toBe('1.0')
    expect(typeof data.exportedAt).toBe('number')
    expect(Array.isArray(data.drafts)).toBe(true)
    expect(data.drafts.length).toBe(2)

    data.drafts.forEach((draft, idx) => {
      expect(draft.name).toBe(drafts[idx].name)
      expect(Array.isArray(draft.rules)).toBe(true)
      expect(typeof draft.testData).toBe('object')
      expect(draft.testData).toHaveProperty('amount')
      expect(draft.testData).toHaveProperty('department')
      expect(draft.testData).toHaveProperty('applicant')
      expect(draft.testData).toHaveProperty('leaveDays')
      expect(draft.testData).toHaveProperty('leaveType')
      expect(draft.testData).toHaveProperty('projectLevel')
      expect(draft.testData).toHaveProperty('isOverseas')
      expect(draft.testData).toHaveProperty('expenseType')
      expect(typeof draft.createdAt).toBe('number')
      expect(typeof draft.updatedAt).toBe('number')
    })
  })

  it('导出的 JSON 可被 validateImportData 验证通过', () => {
    const drafts = [
      createMockDraft('测试草稿'),
    ]

    const jsonStr = exportDraftsToJson(drafts)
    const data = JSON.parse(jsonStr)

    const validation = validateImportData(data)
    expect(validation.valid).toBe(true)
  })

  it('导出的 JSON 内容可被 prepareImportDrafts 处理', () => {
    const drafts = [createMockDraft('导出测试草稿')]
    const jsonStr = exportDraftsToJson(drafts)
    const data = JSON.parse(jsonStr)

    const existingDrafts = []
    const { imports } = prepareImportDrafts(data, existingDrafts)

    expect(imports.length).toBe(1)
    expect(imports[0].name).toBe('导出测试草稿')
    expect(Array.isArray(imports[0].rules)).toBe(true)
    expect(typeof imports[0].testData).toBe('object')
    expect(typeof imports[0].id).toBe('string')
  })

  it('空草稿也能正常导出', () => {
    const jsonStr = exportDraftsToJson([])
    const data = JSON.parse(jsonStr)

    expect(data.version).toBe('1.0')
    expect(Array.isArray(data.drafts)).toBe(true)
    expect(data.drafts.length).toBe(0)
  })

  it('导出的 JSON 不包含 id 字段（导入时重新生成）', () => {
    const draftWithId = createMockDraft('测试')
    draftWithId.id = 'should-not-appear-in-export'

    const jsonStr = exportDraftsToJson([draftWithId])
    const data = JSON.parse(jsonStr)

    expect(data.drafts[0]).not.toHaveProperty('id')
  })
})

describe('导入冲突重命名测试', () => {
  it('名称无冲突时保持原名', () => {
    const existingNames = ['草稿A', '草稿B']
    const result = resolveNameConflict(existingNames, '草稿C')
    expect(result).toBe('草稿C')
  })

  it('名称冲突时添加时间戳后缀', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-13T10:30:45'))

    const existingNames = ['测试草稿']
    const result = resolveNameConflict(existingNames, '测试草稿')

    expect(result).toMatch(/^测试草稿_20260613_103045$/)

    vi.useRealTimers()
  })

  it('generateTimestampSuffix 生成正确格式', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-15T08:05:09'))

    const suffix = generateTimestampSuffix()
    expect(suffix).toBe('20260115_080509')

    vi.useRealTimers()
  })

  it('导入冲突草稿被重命名为带时间戳', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-13T14:20:30'))

    const existingDrafts = [
      { ...createMockDraft('重复草稿'), id: 'existing-1' },
    ]

    const importData = {
      version: '1.0',
      exportedAt: Date.now(),
      drafts: [
        {
          name: '重复草稿',
          rules: [createMockRule('imported', 0)],
          testData: { amount: 1000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    }

    const { imports, renamed } = prepareImportDrafts(importData, existingDrafts)

    expect(renamed.length).toBe(1)
    expect(renamed[0].original).toBe('重复草稿')
    expect(renamed[0].new).toBe('重复草稿_20260613_142030')
    expect(imports[0].name).toBe('重复草稿_20260613_142030')

    vi.useRealTimers()
  })

  it('多个同名冲突依次重命名', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-13T14:20:30'))

    const existingDrafts = [
      { ...createMockDraft('草稿1'), id: 'e1' },
    ]

    const importData = {
      version: '1.0',
      exportedAt: Date.now(),
      drafts: [
        {
          name: '草稿1',
          rules: [createMockRule('r1', 0)],
          testData: { amount: 1000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          name: '草稿1',
          rules: [createMockRule('r2', 0)],
          testData: { amount: 2000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    }

    const { imports, renamed } = prepareImportDrafts(importData, existingDrafts)

    expect(renamed.length).toBe(2)
    expect(imports[0].name).toBe('草稿1_20260613_142030')
    expect(imports[1].name).toBe('草稿1_20260613_142030')

    vi.useRealTimers()
  })

  it('部分冲突部分不冲突的混合导入', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-13T09:00:00'))

    const existingDrafts = [
      { ...createMockDraft('已存在'), id: 'e1' },
    ]

    const importData = {
      version: '1.0',
      exportedAt: Date.now(),
      drafts: [
        {
          name: '已存在',
          rules: [createMockRule('r1', 0)],
          testData: { amount: 1000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          name: '新草稿',
          rules: [createMockRule('r2', 0)],
          testData: { amount: 2000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          name: '已存在',
          rules: [createMockRule('r3', 0)],
          testData: { amount: 3000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    }

    const { imports, renamed } = prepareImportDrafts(importData, existingDrafts)

    expect(imports.length).toBe(3)
    expect(renamed.length).toBe(2)
    expect(imports[0].name).toBe('已存在_20260613_090000')
    expect(imports[1].name).toBe('新草稿')
    expect(imports[2].name).toBe('已存在_20260613_090000')

    vi.useRealTimers()
  })

  it('导入的草稿会生成新的 id', () => {
    const importData = {
      version: '1.0',
      exportedAt: Date.now(),
      drafts: [
        {
          name: '测试',
          rules: [createMockRule('r1', 0)],
          testData: { amount: 1000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    }

    const { imports } = prepareImportDrafts(importData, [])

    expect(typeof imports[0].id).toBe('string')
    expect(imports[0].id.length).toBeGreaterThan(0)
  })
})

describe('validateImportData 验证测试', () => {
  it('有效数据验证通过', () => {
    const data = {
      version: '1.0',
      exportedAt: Date.now(),
      drafts: [
        {
          name: '有效草稿',
          rules: [createMockRule('r1', 0)],
          testData: { amount: 1000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    }

    const result = validateImportData(data)
    expect(result.valid).toBe(true)
  })

  it('缺少 drafts 数组验证失败', () => {
    const data = {
      version: '1.0',
      exportedAt: Date.now(),
    }

    const result = validateImportData(data)
    expect(result.valid).toBe(false)
    expect(result.error).toContain('drafts')
  })

  it('草稿缺少 name 验证失败', () => {
    const data = {
      version: '1.0',
      exportedAt: Date.now(),
      drafts: [
        {
          rules: [createMockRule('r1', 0)],
          testData: { amount: 1000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
        },
      ],
    }

    const result = validateImportData(data)
    expect(result.valid).toBe(false)
    expect(result.error).toContain('name')
  })

  it('草稿缺少 rules 验证失败', () => {
    const data = {
      version: '1.0',
      exportedAt: Date.now(),
      drafts: [
        {
          name: '测试',
          testData: { amount: 1000, department: 'tech', applicant: '', leaveDays: 0, leaveType: 'annual', projectLevel: 'A', isOverseas: false, expenseType: 'travel' },
        },
      ],
    }

    const result = validateImportData(data)
    expect(result.valid).toBe(false)
    expect(result.error).toContain('rules')
  })

  it('草稿缺少 testData 验证失败', () => {
    const data = {
      version: '1.0',
      exportedAt: Date.now(),
      drafts: [
        {
          name: '测试',
          rules: [createMockRule('r1', 0)],
        },
      ],
    }

    const result = validateImportData(data)
    expect(result.valid).toBe(false)
    expect(result.error).toContain('testData')
  })
})
