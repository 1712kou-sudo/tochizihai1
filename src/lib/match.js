/**
 * @param {Object[]} receptacles - public/data/receptacles.json のデータ
 * @param {{ municipalityCode: string, frequency: string, physical: string, career: string }} conditions
 * @returns {Object[]} 条件に一致した受け皿の配列
 */
export function matchReceptacles(receptacles, conditions) {
  const { municipalityCode, frequency, physical, career } = conditions
  return receptacles.filter(
    (r) =>
      r.municipality_code === municipalityCode &&
      r.frequency_tags.includes(frequency) &&
      r.physical_tags.includes(physical) &&
      r.career_tags.includes(career)
  )
}
