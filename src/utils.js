export function reorderArray(arr, fromIndex, toIndex) {
  if (fromIndex === toIndex) return arr
  const result = [...arr]
  const [removed] = result.splice(fromIndex, 1)
  result.splice(toIndex, 0, removed)
  return result
}

export function updatePriorities(rules) {
  return rules.map((rule, index) => ({
    ...rule,
    priority: index,
  }))
}

export function moveRule(rules, fromIndex, toIndex) {
  const reordered = reorderArray(rules, fromIndex, toIndex)
  return updatePriorities(reordered)
}

export function generateTimestampSuffix() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
}

export function resolveNameConflict(existingNames, targetName) {
  if (!existingNames.includes(targetName)) {
    return targetName
  }
  const suffix = generateTimestampSuffix()
  return `${targetName}_${suffix}`
}

export function exportDraftsToJson(drafts) {
  const exportData = {
    version: '1.0',
    exportedAt: Date.now(),
    drafts: drafts.map(draft => ({
      name: draft.name,
      rules: draft.rules,
      testData: draft.testData,
      createdAt: draft.createdAt,
      updatedAt: draft.updatedAt,
    })),
  }
  return JSON.stringify(exportData, null, 2)
}

export function validateImportData(data) {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: '无效的JSON格式' }
  }
  if (!Array.isArray(data.drafts)) {
    return { valid: false, error: '缺少 drafts 数组' }
  }
  for (let i = 0; i < data.drafts.length; i++) {
    const draft = data.drafts[i]
    if (!draft.name) {
      return { valid: false, error: `第 ${i + 1} 个草稿缺少 name 字段` }
    }
    if (!Array.isArray(draft.rules)) {
      return { valid: false, error: `草稿 "${draft.name}" 缺少 rules 数组` }
    }
    if (!draft.testData || typeof draft.testData !== 'object') {
      return { valid: false, error: `草稿 "${draft.name}" 缺少 testData 对象` }
    }
  }
  return { valid: true }
}

export function prepareImportDrafts(importData, existingDrafts) {
  const existingNames = existingDrafts.map(d => d.name)
  const imports = []
  const renamed = []

  importData.drafts.forEach(draft => {
    const resolvedName = resolveNameConflict(existingNames, draft.name)
    if (resolvedName !== draft.name) {
      renamed.push({ original: draft.name, new: resolvedName })
    }
    existingNames.push(resolvedName)
    imports.push({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: resolvedName,
      rules: draft.rules,
      testData: draft.testData,
      createdAt: draft.createdAt || Date.now(),
      updatedAt: draft.updatedAt || Date.now(),
    })
  })

  return { imports, renamed }
}

export function downloadJsonFile(content, filename) {
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
