import React from 'react'
import {
  FIELD_OPTIONS,
  getFieldConfig,
  getOperatorOptions,
  getSelectOptions,
  getFieldLabel,
  getOperatorLabel,
  getOptionLabel,
} from './constants'

export default function ConditionGroup({
  group,
  groupIndex,
  onUpdate,
  onRemove,
  canRemove,
}) {
  const updateLogic = (logic) => {
    onUpdate({ ...group, logic })
  }

  const addCondition = () => {
    const newCondition = {
      id: Date.now() + Math.random(),
      field: 'amount',
      operator: 'gt',
      value: '',
    }
    onUpdate({
      ...group,
      conditions: [...group.conditions, newCondition],
    })
  }

  const updateCondition = (conditionId, updates) => {
    const newConditions = group.conditions.map(c =>
      c.id === conditionId ? { ...c, ...updates } : c
    )
    onUpdate({ ...group, conditions: newConditions })
  }

  const removeCondition = (conditionId) => {
    if (group.conditions.length <= 1) return
    const newConditions = group.conditions.filter(c => c.id !== conditionId)
    onUpdate({ ...group, conditions: newConditions })
  }

  return (
    <div className="condition-group">
      <div className="condition-group-header">
        <div className="condition-group-logic">
          <span>条件组合逻辑：</span>
          <select
            className="form-select"
            style={{ width: 'auto', padding: '4px 8px' }}
            value={group.logic}
            onChange={(e) => updateLogic(e.target.value)}
          >
            <option value="AND">AND（全部满足）</option>
            <option value="OR">OR（任一满足）</option>
          </select>
          <span className={`logic-tag ${group.logic.toLowerCase()}`}>{group.logic}</span>
        </div>
        {canRemove && (
          <button className="btn btn-text" onClick={onRemove}>
            删除组
          </button>
        )}
      </div>

      {group.conditions.map((condition, idx) => (
        <ConditionRow
          key={condition.id}
          condition={condition}
          index={idx}
          canRemove={group.conditions.length > 1}
          onUpdate={(updates) => updateCondition(condition.id, updates)}
          onRemove={() => removeCondition(condition.id)}
        />
      ))}

      <button className="btn btn-sm add-condition-btn" onClick={addCondition}>
        + 添加条件
      </button>
    </div>
  )
}

function ConditionRow({ condition, onUpdate, onRemove, canRemove }) {
  const fieldConfig = getFieldConfig(condition.field)
  const fieldType = fieldConfig ? fieldConfig.type : 'text'
  const operatorOptions = getOperatorOptions(fieldType)
  const selectOptions = getSelectOptions(condition.field)

  const handleFieldChange = (field) => {
    const newFieldConfig = getFieldConfig(field)
    const newType = newFieldConfig ? newFieldConfig.type : 'text'
    const newOperators = getOperatorOptions(newType)
    const newOperator = newOperators.length > 0 ? newOperators[0].value : 'eq'

    let newValue = ''
    if (newType === 'boolean') {
      newValue = 'true'
    } else if (newType === 'select') {
      const options = getSelectOptions(field)
      newValue = options.length > 0 ? options[0].value : ''
    }

    onUpdate({ field, operator: newOperator, value: newValue })
  }

  const renderValueInput = () => {
    if (fieldType === 'boolean') {
      return (
        <select
          className="form-select"
          value={condition.value}
          onChange={(e) => onUpdate({ value: e.target.value })}
        >
          <option value="true">是</option>
          <option value="false">否</option>
        </select>
      )
    }

    if (fieldType === 'select') {
      if (condition.operator === 'in') {
        return (
          <div style={{ fontSize: '12px', color: '#909399' }}>
            多选值（逗号分隔）：
            <input
              type="text"
              className="form-input"
              placeholder="如: tech,product"
              value={condition.value}
              onChange={(e) => onUpdate({ value: e.target.value })}
            />
          </div>
        )
      }
      return (
        <select
          className="form-select"
          value={condition.value}
          onChange={(e) => onUpdate({ value: e.target.value })}
        >
          {selectOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      )
    }

    if (condition.operator === 'between') {
      return (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            type="number"
            className="form-input"
            placeholder="最小值"
            value={Array.isArray(condition.value) ? condition.value[0] : ''}
            onChange={(e) => {
              const val = Array.isArray(condition.value) ? [...condition.value] : ['', '']
              val[0] = e.target.value
              onUpdate({ value: val })
            }}
          />
          <span style={{ color: '#909399' }}>到</span>
          <input
            type="number"
            className="form-input"
            placeholder="最大值"
            value={Array.isArray(condition.value) ? condition.value[1] : ''}
            onChange={(e) => {
              const val = Array.isArray(condition.value) ? [...condition.value] : ['', '']
              val[1] = e.target.value
              onUpdate({ value: val })
            }}
          />
        </div>
      )
    }

    return (
      <input
        type={fieldType === 'number' ? 'number' : 'text'}
        className="form-input"
        placeholder="请输入值"
        value={condition.value}
        onChange={(e) => onUpdate({ value: e.target.value })}
      />
    )
  }

  return (
    <div className="condition-row">
      <select
        className="form-select"
        value={condition.field}
        onChange={(e) => handleFieldChange(e.target.value)}
      >
        {FIELD_OPTIONS.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>

      <select
        className="form-select"
        value={condition.operator}
        onChange={(e) => onUpdate({ operator: e.target.value })}
      >
        {operatorOptions.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>

      {renderValueInput()}

      <button
        className="condition-remove"
        onClick={onRemove}
        disabled={!canRemove}
        style={{ opacity: canRemove ? 1 : 0.3, cursor: canRemove ? 'pointer' : 'not-allowed' }}
      >
        ×
      </button>
    </div>
  )
}
