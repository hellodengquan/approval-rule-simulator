const STORAGE_KEY = 'approval_rule_drafts'

export function getDrafts() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (e) {
    console.error('读取草稿失败:', e)
    return []
  }
}

export function saveDraft(name, rules, testData) {
  const drafts = getDrafts()
  const draft = {
    id: Date.now().toString(),
    name,
    rules,
    testData,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
  drafts.unshift(draft)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts))
  return draft
}

export function updateDraft(id, name, rules, testData) {
  const drafts = getDrafts()
  const index = drafts.findIndex(d => d.id === id)
  if (index > -1) {
    drafts[index] = {
      ...drafts[index],
      name,
      rules,
      testData,
      updatedAt: Date.now(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts))
    return drafts[index]
  }
  return null
}

export function deleteDraft(id) {
  const drafts = getDrafts()
  const filtered = drafts.filter(d => d.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
  return filtered
}

export function loadDraft(id) {
  const drafts = getDrafts()
  return drafts.find(d => d.id === id) || null
}

export function formatTime(timestamp) {
  const date = new Date(timestamp)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function setDrafts(drafts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts))
  return drafts
}
