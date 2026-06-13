import React from 'react'
import {
  getFieldLabel,
  getOperatorLabel,
  getOptionLabel,
  getFieldConfig,
  ACTION_TYPES,
  APPROVAL_LEVELS,
} from './constants'

export default function SimulationResult({ result }) {
  if (!result) {
    return (
      <div className="card" style={{ marginTop: '20px' }}>
        <div className="card-title">
          <span className="icon"></span>
          模拟结果
        </div>
        <div className="empty-tip">
          点击「开始试算」按钮查看模拟结果
        </div>
      </div>
    )
  }

  const actionLabel = ACTION_TYPES.find(a => a.value === result.finalAction?.type)?.label || '无'

  return (
    <div className="simulation-result">
      <div className="simulation-summary">
        <h3>模拟结果</h3>
        <div style={{ display: 'flex', gap: '40px', marginTop: '12px' }}>
          <div>
            <div style={{ fontSize: '14px', opacity: 0.85 }}>命中规则</div>
            <div className="summary-value">{result.hitCount} / {result.totalCount}</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', opacity: 0.85 }}>最终动作</div>
            <div style={{ fontSize: '18px', fontWeight: '500', marginTop: '4px' }}>
              {actionLabel}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <span className="icon"></span>
          规则命中详情
        </div>

        {result.allResults.map((ruleResult, idx) => (
          <RuleResultItem key={ruleResult.ruleId} ruleResult={ruleResult} index={idx} />
        ))}
      </div>
    </div>
  )
}

function RuleResultItem({ ruleResult, index }) {
  const [expanded, setExpanded] = React.useState(true)

  return (
    <div className="rule-result-item">
      <div className="rule-result-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ color: '#909399', fontSize: '13px' }}>#{index + 1}</span>
          <span className="rule-result-name">{ruleResult.ruleName}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className={`rule-result-status ${ruleResult.hit ? 'hit' : 'miss'}`}>
            {ruleResult.hit ? '命中 ✓' : '未命中'}
          </span>
          <button
            className="btn btn-text btn-sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? '收起' : '展开'}
          </button>
        </div>
      </div>

      {expanded && (
        <>
          {ruleResult.groupResults.map((group, gIdx) => (
            <div key={gIdx} style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '13px', color: '#606266', marginBottom: '6px' }}>
                条件组 {gIdx + 1}
                <span className={`logic-tag ${group.logic.toLowerCase()}`} style={{ marginLeft: '8px' }}>
                  {group.logic}
                </span>
                <span style={{ marginLeft: '8px', color: group.hit ? '#67c23a' : '#c0c4cc' }}>
                  {group.hit ? '满足' : '不满足'}
                </span>
              </div>
              <div className="condition-detail">
                {group.conditionResults.map((cr, cIdx) => (
                  <div key={cIdx} className="condition-detail-item">
                    <span className={`status-dot ${cr.hit ? 'hit' : 'miss'}`}></span>
                    <span className="condition-text">
                      {formatConditionText(cr.condition)}
                    </span>
                    <span className="condition-value">
                      {cr.hit ? '✓ 满足' : '✗ 不满足'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {ruleResult.hit && ruleResult.action && (
            <div className="action-result">
              <span className="action-icon">➜</span>
              <strong>执行动作：</strong>
              {formatAction(ruleResult.action)}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function formatConditionText(condition) {
  const { field, operator, value } = condition
  const fieldConfig = getFieldConfig(field)
  const fieldLabel = getFieldLabel(field)
  const operatorLabel = getOperatorLabel(operator)

  let valueLabel = value
  if (fieldConfig?.type === 'select') {
    if (operator === 'in') {
      const values = String(value).split(',')
      valueLabel = values.map(v => getOptionLabel(field, v)).join(', ')
    } else {
      valueLabel = getOptionLabel(field, value)
    }
  } else if (fieldConfig?.type === 'boolean') {
    valueLabel = value === 'true' || value === true ? '是' : '否'
  } else if (operator === 'between' && Array.isArray(value)) {
    valueLabel = `${value[0]} - ${value[1]}`
  }

  return `${fieldLabel} ${operatorLabel} ${valueLabel}`
}

function formatAction(action) {
  const actionType = ACTION_TYPES.find(a => a.value === action.type)
  let text = actionType?.label || action.type

  if (action.type === 'escalate' && action.approvalLevel) {
    const level = APPROVAL_LEVELS.find(l => l.value === action.approvalLevel)
    text += ` → ${level?.label || action.approvalLevel}`
  }
  if (action.type === 'notify' && action.notifiers) {
    text += ` → 通知：${action.notifiers}`
  }
  if (action.type === 'reject' && action.reason) {
    text += ` → 原因：${action.reason}`
  }

  return text
}
