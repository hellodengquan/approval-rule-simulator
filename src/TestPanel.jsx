import React from 'react'
import {
  FIELD_OPTIONS,
  DEPARTMENT_OPTIONS,
  LEAVE_TYPE_OPTIONS,
  PROJECT_LEVEL_OPTIONS,
  EXPENSE_TYPE_OPTIONS,
  getFieldConfig,
} from './constants'

const SELECT_OPTIONS_MAP = {
  department: DEPARTMENT_OPTIONS,
  leaveType: LEAVE_TYPE_OPTIONS,
  projectLevel: PROJECT_LEVEL_OPTIONS,
  expenseType: EXPENSE_TYPE_OPTIONS,
}

export default function TestPanel({ testData, onUpdate }) {
  const handleChange = (field, value) => {
    onUpdate({ ...testData, [field]: value })
  }

  return (
    <div className="card">
      <div className="card-title">
        <span className="icon"></span>
        模拟测试数据
      </div>

      <div className="test-data-section">
        {FIELD_OPTIONS.map(field => (
          <div key={field.value} className="test-data-item">
            <label>{field.label}</label>
            {renderInput(field, testData[field.value], (val) => handleChange(field.value, val))}
          </div>
        ))}
      </div>
    </div>
  )
}

function renderInput(field, value, onChange) {
  switch (field.type) {
    case 'number':
      return (
        <input
          type="number"
          className="form-input"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          placeholder={`请输入${field.label}`}
        />
      )
    case 'boolean':
      return (
        <select
          className="form-select"
          value={String(value)}
          onChange={(e) => onChange(e.target.value === 'true')}
        >
          <option value="true">是</option>
          <option value="false">否</option>
        </select>
      )
    case 'select':
      const options = SELECT_OPTIONS_MAP[field.value] || []
      return (
        <select
          className="form-select"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">请选择</option>
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      )
    case 'text':
    default:
      return (
        <input
          type="text"
          className="form-input"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`请输入${field.label}`}
        />
      )
  }
}
