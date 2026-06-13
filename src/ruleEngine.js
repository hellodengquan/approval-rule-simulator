import { getFieldConfig } from './constants'

export function evaluateCondition(condition, testData) {
  const { field, operator, value } = condition
  const fieldConfig = getFieldConfig(field)
  const fieldType = fieldConfig ? fieldConfig.type : 'text'
  const actualValue = testData[field]

  let result = false
  let explanation = ''

  switch (fieldType) {
    case 'number':
      result = evaluateNumberCondition(actualValue, operator, value)
      explanation = `条件: ${field} ${operator} ${value}，实际值: ${actualValue}`
      break
    case 'boolean':
      result = String(actualValue) === String(value)
      explanation = `条件: ${field} = ${value}，实际值: ${actualValue}`
      break
    case 'select':
      if (operator === 'in') {
        const values = Array.isArray(value) ? value : String(value).split(',')
        result = values.includes(String(actualValue))
        explanation = `条件: ${field} 属于 [${values.join(', ')}]，实际值: ${actualValue}`
      } else {
        result = evaluateStringCondition(String(actualValue), operator, String(value))
        explanation = `条件: ${field} ${operator} ${value}，实际值: ${actualValue}`
      }
      break
    case 'text':
    default:
      result = evaluateStringCondition(String(actualValue || ''), operator, String(value || ''))
      explanation = `条件: ${field} ${operator} "${value}"，实际值: "${actualValue}"`
      break
  }

  return {
    hit: result,
    explanation,
    condition,
  }
}

function evaluateNumberCondition(actual, operator, expected) {
  const actualNum = Number(actual)
  const expectedNum = Number(expected)

  if (isNaN(actualNum) || isNaN(expectedNum)) return false

  switch (operator) {
    case 'gt': return actualNum > expectedNum
    case 'gte': return actualNum >= expectedNum
    case 'lt': return actualNum < expectedNum
    case 'lte': return actualNum <= expectedNum
    case 'eq': return actualNum === expectedNum
    case 'neq': return actualNum !== expectedNum
    case 'between':
      if (Array.isArray(expected)) {
        return actualNum >= Number(expected[0]) && actualNum <= Number(expected[1])
      }
      return false
    default: return false
  }
}

function evaluateStringCondition(actual, operator, expected) {
  switch (operator) {
    case 'eq': return actual === expected
    case 'neq': return actual !== expected
    case 'contains': return actual.includes(expected)
    case 'startsWith': return actual.startsWith(expected)
    case 'endsWith': return actual.endsWith(expected)
    default: return false
  }
}

export function evaluateConditionGroup(conditionGroup, testData) {
  const { conditions, logic } = conditionGroup
  const results = conditions.map(c => evaluateCondition(c, testData))

  let groupHit = false
  if (logic === 'AND') {
    groupHit = results.every(r => r.hit)
  } else {
    groupHit = results.some(r => r.hit)
  }

  return {
    hit: groupHit,
    conditionResults: results,
    logic,
  }
}

export function evaluateRule(rule, testData) {
  const { id, name, conditionGroups, action } = rule
  const groupResults = conditionGroups.map(cg => evaluateConditionGroup(cg, testData))

  const ruleHit = groupResults.every(gr => gr.hit)

  return {
    ruleId: id,
    ruleName: name,
    hit: ruleHit,
    groupResults,
    action,
  }
}

export function runSimulation(rules, testData) {
  const sortedRules = [...rules].sort((a, b) => (a.priority || 0) - (b.priority || 0))
  const ruleResults = sortedRules.map(rule => evaluateRule(rule, testData))

  const hitRules = ruleResults.filter(r => r.hit)
  const finalAction = hitRules.length > 0 ? hitRules[0].action : null

  return {
    hitCount: hitRules.length,
    totalCount: rules.length,
    finalAction,
    firstHitRule: hitRules.length > 0 ? hitRules[0] : null,
    allResults: ruleResults,
  }
}
