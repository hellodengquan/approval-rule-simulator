import React from 'react'
import ConditionGroup from './ConditionGroup.jsx'
import { ACTION_TYPES, APPROVAL_LEVELS } from './constants'

export default function RuleEditor({ rule, index, onUpdate, onRemove, canRemove, onDragStart, onDragOver, onDrop, draggable }) {
  const updateName = (name) => {
    onUpdate({ ...rule, name })
  }

  const updatePriority = (priority) => {
    onUpdate({ ...rule, priority: Number(priority) || 0 })
  }

  const updateAction = (actionType) => {
    onUpdate({
      ...rule,
      action: {
        ...rule.action,
        type: actionType,
      },
    })
  }

  const updateActionDetail = (key, value) => {
    onUpdate({
      ...rule,
      action: {
        ...rule.action,
        [key]: value,
      },
    })
  }

  const addConditionGroup = () => {
    const newGroup = {
      id: Date.now() + Math.random(),
      logic: 'AND',
      conditions: [
        {
          id: Date.now() + Math.random() + 1,
          field: 'amount',
          operator: 'gt',
          value: '',
        },
      ],
    }
    onUpdate({
      ...rule,
      conditionGroups: [...rule.conditionGroups, newGroup],
    })
  }

  const updateConditionGroup = (groupId, updates) => {
    const newGroups = rule.conditionGroups.map(g =>
      g.id === groupId ? { ...g, ...updates } : g
    )
    onUpdate({ ...rule, conditionGroups: newGroups })
  }

  const removeConditionGroup = (groupId) => {
    if (rule.conditionGroups.length <= 1) return
    const newGroups = rule.conditionGroups.filter(g => g.id !== groupId)
    onUpdate({ ...rule, conditionGroups: newGroups })
  }

  const handleDragStart = (e) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', index.toString())
    if (onDragStart) onDragStart(index)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (onDragOver) onDragOver(index)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    if (onDrop) onDrop(index)
  }

  return (
    <div
      className="rule-section"
      draggable={draggable}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="rule-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
          <span
            className="drag-handle"
            style={{
              cursor: draggable ? 'grab' : 'default',
              color: '#c0c4cc',
              fontSize: '18px',
              userSelect: 'none',
            }}
            title="拖拽排序"
          >
            ⋮⋮
          </span>
          <input
            type="text"
            className="rule-name-input"
            placeholder={`规则 ${index + 1}：请输入规则名称`}
            value={rule.name}
            onChange={(e) => updateName(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="rule-priority">
            <span>优先级:</span>
            <input
              type="number"
              value={rule.priority || 0}
              onChange={(e) => updatePriority(e.target.value)}
              min="0"
            />
          </div>
          {canRemove && (
            <button className="btn btn-sm btn-danger" onClick={onRemove}>
              删除规则
            </button>
          )}
        </div>
      </div>

      <div style={{ marginBottom: '12px', fontSize: '13px', color: '#909399' }}>
        多个条件组之间为 <span className="logic-tag and">AND</span> 关系（全部组都需满足）
      </div>

      {rule.conditionGroups.map((group, gIdx) => (
        <ConditionGroup
          key={group.id}
          group={group}
          groupIndex={gIdx}
          canRemove={rule.conditionGroups.length > 1}
          onUpdate={(updates) => updateConditionGroup(group.id, updates)}
          onRemove={() => removeConditionGroup(group.id)}
        />
      ))}

      <button
        className="btn btn-sm"
        style={{ marginTop: '8px' }}
        onClick={addConditionGroup}
      >
        + 添加条件组
      </button>

      <div className="action-section" style={{ marginTop: '16px' }}>
        <div style={{ marginBottom: '10px', fontWeight: '500', color: '#67c23a' }}>
          命中后动作
        </div>
        <div className="action-row">
          <select
            className="form-select"
            style={{ width: '180px' }}
            value={rule.action.type}
            onChange={(e) => updateAction(e.target.value)}
          >
            {ACTION_TYPES.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {rule.action.type === 'escalate' && (
            <select
              className="form-select"
              style={{ width: '220px' }}
              value={rule.action.approvalLevel || ''}
              onChange={(e) => updateActionDetail('approvalLevel', e.target.value)}
            >
              <option value="">请选择审批级别</option>
              {APPROVAL_LEVELS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          )}

          {rule.action.type === 'notify' && (
            <input
              type="text"
              className="form-input"
              style={{ flex: 1 }}
              placeholder="通知人（多人用逗号分隔）"
              value={rule.action.notifiers || ''}
              onChange={(e) => updateActionDetail('notifiers', e.target.value)}
            />
          )}

          {rule.action.type === 'reject' && (
            <input
              type="text"
              className="form-input"
              style={{ flex: 1 }}
              placeholder="拒绝原因"
              value={rule.action.reason || ''}
              onChange={(e) => updateActionDetail('reason', e.target.value)}
            />
          )}
        </div>
      </div>
    </div>
  )
}
