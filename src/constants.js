export const FIELD_OPTIONS = [
  { value: 'amount', label: '申请金额', type: 'number' },
  { value: 'department', label: '申请部门', type: 'select' },
  { value: 'applicant', label: '申请人', type: 'text' },
  { value: 'leaveDays', label: '请假天数', type: 'number' },
  { value: 'leaveType', label: '请假类型', type: 'select' },
  { value: 'projectLevel', label: '项目等级', type: 'select' },
  { value: 'isOverseas', label: '是否海外', type: 'boolean' },
  { value: 'expenseType', label: '费用类型', type: 'select' },
]

export const DEPARTMENT_OPTIONS = [
  { value: 'tech', label: '技术部' },
  { value: 'product', label: '产品部' },
  { value: 'sales', label: '销售部' },
  { value: 'hr', label: '人力资源部' },
  { value: 'finance', label: '财务部' },
  { value: 'marketing', label: '市场部' },
]

export const LEAVE_TYPE_OPTIONS = [
  { value: 'annual', label: '年假' },
  { value: 'sick', label: '病假' },
  { value: 'personal', label: '事假' },
  { value: 'maternity', label: '产假' },
  { value: 'bereavement', label: '丧假' },
]

export const PROJECT_LEVEL_OPTIONS = [
  { value: 'S', label: 'S级' },
  { value: 'A', label: 'A级' },
  { value: 'B', label: 'B级' },
  { value: 'C', label: 'C级' },
]

export const EXPENSE_TYPE_OPTIONS = [
  { value: 'travel', label: '差旅费' },
  { value: 'entertainment', label: '招待费' },
  { value: 'office', label: '办公费' },
  { value: 'training', label: '培训费' },
]

export const OPERATORS = {
  number: [
    { value: 'gt', label: '大于' },
    { value: 'gte', label: '大于等于' },
    { value: 'lt', label: '小于' },
    { value: 'lte', label: '小于等于' },
    { value: 'eq', label: '等于' },
    { value: 'neq', label: '不等于' },
    { value: 'between', label: '在...之间' },
  ],
  text: [
    { value: 'eq', label: '等于' },
    { value: 'neq', label: '不等于' },
    { value: 'contains', label: '包含' },
    { value: 'startsWith', label: '开头是' },
    { value: 'endsWith', label: '结尾是' },
  ],
  select: [
    { value: 'eq', label: '等于' },
    { value: 'neq', label: '不等于' },
    { value: 'in', label: '属于' },
  ],
  boolean: [
    { value: 'eq', label: '等于' },
  ],
}

export const ACTION_TYPES = [
  { value: 'approve', label: '自动通过' },
  { value: 'reject', label: '自动拒绝' },
  { value: 'escalate', label: '升级审批' },
  { value: 'notify', label: '发送通知' },
]

export const APPROVAL_LEVELS = [
  { value: 'level1', label: '一级审批（直属领导）' },
  { value: 'level2', label: '二级审批（部门负责人）' },
  { value: 'level3', label: '三级审批（总监）' },
  { value: 'level4', label: '四级审批（VP）' },
  { value: 'level5', label: '五级审批（CEO）' },
]

export function getFieldConfig(fieldValue) {
  return FIELD_OPTIONS.find(f => f.value === fieldValue)
}

export function getSelectOptions(fieldValue) {
  const map = {
    department: DEPARTMENT_OPTIONS,
    leaveType: LEAVE_TYPE_OPTIONS,
    projectLevel: PROJECT_LEVEL_OPTIONS,
    expenseType: EXPENSE_TYPE_OPTIONS,
  }
  return map[fieldValue] || []
}

export function getOperatorOptions(fieldType) {
  return OPERATORS[fieldType] || OPERATORS.text
}

export function getFieldLabel(fieldValue) {
  const field = getFieldConfig(fieldValue)
  return field ? field.label : fieldValue
}

export function getOperatorLabel(operator) {
  const allOps = [...OPERATORS.number, ...OPERATORS.text, ...OPERATORS.select, ...OPERATORS.boolean]
  const op = allOps.find(o => o.value === operator)
  return op ? op.label : operator
}

export function getOptionLabel(fieldValue, optionValue) {
  const options = getSelectOptions(fieldValue)
  const opt = options.find(o => o.value === optionValue)
  return opt ? opt.label : optionValue
}
