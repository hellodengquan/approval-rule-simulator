import React, { useState, useEffect, useRef } from 'react'
import RuleEditor from './RuleEditor.jsx'
import TestPanel from './TestPanel.jsx'
import SimulationResult from './SimulationResult.jsx'
import { runSimulation } from './ruleEngine'
import { getDrafts, saveDraft, deleteDraft, loadDraft, updateDraft, formatTime, setDrafts as saveDraftsToStorage } from './draftStorage'
import { moveRule, exportDraftsToJson, downloadJsonFile, validateImportData, prepareImportDrafts } from './utils'

function createDefaultRule(index) {
  return {
    id: Date.now().toString() + index + Math.random(),
    name: `审批规则 ${index + 1}`,
    priority: index,
    conditionGroups: [
      {
        id: Date.now().toString() + index + '-g1',
        logic: 'AND',
        conditions: [
          {
            id: Date.now().toString() + index + '-c1',
            field: 'amount',
            operator: 'gt',
            value: '1000',
          },
        ],
      },
    ],
    action: {
      type: 'escalate',
      approvalLevel: 'level2',
    },
  }
}

const DEFAULT_TEST_DATA = {
  amount: 5000,
  department: 'tech',
  applicant: '张三',
  leaveDays: 3,
  leaveType: 'annual',
  projectLevel: 'A',
  isOverseas: false,
  expenseType: 'travel',
}

export default function App() {
  const [rules, setRules] = useState([
    createDefaultRule(0),
  ])
  const [testData, setTestData] = useState(DEFAULT_TEST_DATA)
  const [simulationResult, setSimulationResult] = useState(null)
  const [drafts, setDrafts] = useState([])
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [currentDraftId, setCurrentDraftId] = useState(null)
  const [draggedIndex, setDraggedIndex] = useState(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const [importResult, setImportResult] = useState(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    setDrafts(getDrafts())
  }, [])

  const addRule = () => {
    const newRule = createDefaultRule(rules.length)
    setRules([...rules, newRule])
  }

  const updateRule = (ruleId, updates) => {
    const newRules = rules.map(r =>
      r.id === ruleId ? { ...r, ...updates } : r
    )
    setRules(newRules)
    setSimulationResult(null)
  }

  const removeRule = (ruleId) => {
    if (rules.length <= 1) return
    setRules(rules.filter(r => r.id !== ruleId))
    setSimulationResult(null)
  }

  const handleDragStart = (index) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (index) => {
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index)
    }
  }

  const handleDrop = (toIndex) => {
    if (draggedIndex !== null && draggedIndex !== toIndex) {
      const newRules = moveRule(rules, draggedIndex, toIndex)
      setRules(newRules)
      setSimulationResult(null)
    }
    setDraggedIndex(null)
    setDragOverIndex(null)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
    setDragOverIndex(null)
  }

  const handleTestDataChange = (data) => {
    setTestData(data)
    setSimulationResult(null)
  }

  const handleRunSimulation = () => {
    const result = runSimulation(rules, testData)
    setSimulationResult(result)
  }

  const handleSaveDraft = () => {
    setDraftName(currentDraftId ? getDraftName() : '')
    setShowSaveModal(true)
  }

  const getDraftName = () => {
    const draft = drafts.find(d => d.id === currentDraftId)
    return draft ? draft.name : ''
  }

  const confirmSaveDraft = () => {
    if (!draftName.trim()) {
      alert('请输入草稿名称')
      return
    }
    if (currentDraftId) {
      updateDraft(currentDraftId, draftName.trim(), rules, testData)
    } else {
      saveDraft(draftName.trim(), rules, testData)
    }
    setDrafts(getDrafts())
    setShowSaveModal(false)
    alert('草稿保存成功')
  }

  const handleLoadDraft = (draftId) => {
    const draft = loadDraft(draftId)
    if (draft) {
      setRules(draft.rules)
      setTestData(draft.testData)
      setCurrentDraftId(draftId)
      setSimulationResult(null)
      alert(`已加载草稿：${draft.name}`)
    }
  }

  const handleDeleteDraft = (draftId, e) => {
    e.stopPropagation()
    if (confirm('确定要删除这个草稿吗？')) {
      deleteDraft(draftId)
      setDrafts(getDrafts())
      if (currentDraftId === draftId) {
        setCurrentDraftId(null)
      }
    }
  }

  const handleNewDraft = () => {
    setRules([createDefaultRule(0)])
    setTestData(DEFAULT_TEST_DATA)
    setCurrentDraftId(null)
    setSimulationResult(null)
  }

  const handleExportDrafts = () => {
    if (drafts.length === 0) {
      alert('没有草稿可导出')
      return
    }
    const jsonContent = exportDraftsToJson(drafts)
    const filename = `approval-drafts-${Date.now()}.json`
    downloadJsonFile(jsonContent, filename)
  }

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result)
        const validation = validateImportData(data)
        if (!validation.valid) {
          alert(`导入失败：${validation.error}`)
          return
        }

        const currentDrafts = getDrafts()
        const { imports, renamed } = prepareImportDrafts(data, currentDrafts)

        const allDrafts = [...imports, ...currentDrafts]
        saveDraftsToStorage(allDrafts)
        setDrafts(allDrafts)

        setImportResult({
          total: imports.length,
          renamed: renamed.length,
          renamedItems: renamed,
        })

        setTimeout(() => setImportResult(null), 5000)
      } catch (err) {
        alert('导入失败：JSON格式错误')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>审批规则模拟器</h1>
          <div className="subtitle">配置审批规则条件，模拟测试数据，预览命中结果</div>
        </div>
        <div className="toolbar">
          <button className="btn" onClick={handleNewDraft}>
            新建
          </button>
          <button className="btn btn-primary" onClick={handleSaveDraft}>
            保存草稿
          </button>
        </div>
      </header>

      <div className="main-layout">
        <div>
          <div className="card">
            <div className="card-title">
              <span className="icon"></span>
              规则配置
              <span style={{ marginLeft: '8px', color: '#909399', fontSize: '13px', fontWeight: 'normal' }}>
                （拖拽左侧 ⋮⋮ 调整顺序，按优先级顺序执行）
              </span>
            </div>

            <div onDragEnd={handleDragEnd}>
              {rules.map((rule, idx) => (
                <div
                  key={rule.id}
                  className={`${draggedIndex === idx ? 'dragging' : ''} ${dragOverIndex === idx ? 'drag-over' : ''}`}
                >
                  <RuleEditor
                    rule={rule}
                    index={idx}
                    canRemove={rules.length > 1}
                    draggable={true}
                    onUpdate={(updates) => updateRule(rule.id, updates)}
                    onRemove={() => removeRule(rule.id)}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  />
                </div>
              ))}
            </div>

            <button
              className="btn"
              style={{ marginTop: '12px', width: '100%', padding: '10px' }}
              onClick={addRule}
            >
              + 添加规则
            </button>
          </div>

          <div className="card draft-section">
            <div className="card-title">
              <span className="icon"></span>
              我的草稿
              <span style={{ marginLeft: '8px', color: '#909399', fontSize: '13px', fontWeight: 'normal' }}>
                （{drafts.length} 个）
              </span>
            </div>

            <div className="draft-actions-row">
              <button className="btn btn-sm" onClick={handleExportDrafts}>
                ↓ 导出JSON
              </button>
              <button className="btn btn-sm" onClick={handleImportClick}>
                ↑ 导入JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden-file-input"
                onChange={handleFileChange}
              />
            </div>

            {importResult && (
              <div style={{
                padding: '10px 12px',
                background: '#f0f9eb',
                border: '1px solid #e1f3d8',
                borderRadius: '4px',
                marginBottom: '12px',
                fontSize: '13px',
                color: '#67c23a',
              }}>
                成功导入 {importResult.total} 个草稿
                {importResult.renamed > 0 && (
                  <div style={{ marginTop: '6px', fontSize: '12px' }}>
                    其中 {importResult.renamed} 个因名称冲突已自动重命名：
                    <ul style={{ margin: '4px 0 0 20px' }}>
                      {importResult.renamedItems.map((item, i) => (
                        <li key={i}>{item.original} → {item.new}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {drafts.length === 0 ? (
              <div className="empty-tip">暂无草稿，点击「保存草稿」创建</div>
            ) : (
              <div className="draft-list">
                {drafts.map(draft => (
                  <div
                    key={draft.id}
                    className="draft-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleLoadDraft(draft.id)}
                  >
                    <div className="draft-item-info">
                      <div className="draft-item-name">{draft.name}</div>
                      <div className="draft-item-time">
                        更新于 {formatTime(draft.updatedAt)}
                      </div>
                    </div>
                    <div className="draft-item-actions">
                      <button
                        className="btn btn-text btn-sm"
                        onClick={(e) => handleDeleteDraft(draft.id, e)}
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="test-panel">
          <TestPanel testData={testData} onUpdate={handleTestDataChange} />

          <button
            className="btn btn-success run-btn"
            onClick={handleRunSimulation}
          >
            ▶ 开始试算
          </button>

          <SimulationResult result={simulationResult} />
        </div>
      </div>

      {showSaveModal && (
        <div className="draft-modal-backdrop" onClick={() => setShowSaveModal(false)}>
          <div className="draft-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{currentDraftId ? '更新草稿' : '保存草稿'}</h3>
            <div className="form-group">
              <label className="form-label">草稿名称</label>
              <input
                type="text"
                className="form-input"
                placeholder="请输入草稿名称"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="draft-modal-footer">
              <button className="btn" onClick={() => setShowSaveModal(false)}>
                取消
              </button>
              <button className="btn btn-primary" onClick={confirmSaveDraft}>
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
