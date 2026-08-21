/**
 * scripts/build-data.js
 *
 * raw/ ディレクトリ内の CSV を読み込み、category-tags.js のタグを付与した上で
 * public/data/receptacles.json を生成するビルドスクリプト。
 *
 * 使用方法:
 *   npm run build:data
 *
 * 依存モジュール: Node.js 標準モジュールのみ（外部パッケージ不使用）
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { getTagsByCategory } from '../src/data/category-tags.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')

/** CSV を読み込むディレクトリの一覧 */
const CSV_DIRS = [
  join(ROOT, 'raw', 'sample'),
  join(ROOT, 'raw', '13105'),
  join(ROOT, 'raw', '13107'),
  join(ROOT, 'raw', '13112'),
]

/** 出力先 */
const OUTPUT_PATH = join(ROOT, 'public', 'data', 'receptacles.json')

/**
 * CSV テキストをレコードの配列にパースする（外部ライブラリ不使用）。
 * - 1 行目はヘッダー行として扱いスキップする
 * - 空行はスキップする
 * - フィールド内のカンマは非対応（簡易パース）
 *
 * @param {string} csvText
 * @param {string} filePath  ログ表示用のファイルパス
 * @returns {Object[]}
 */
function parseCsv(csvText, filePath) {
  const lines = csvText.split(/\r?\n/)
  if (lines.length === 0) return []

  const header = lines[0].split(',').map((h) => h.trim())
  const records = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = line.split(',')
    if (values.length !== header.length) {
      console.warn(`  [警告] ${filePath} 行${i + 1}: カラム数が不一致です。スキップします。`)
      continue
    }

    const raw = {}
    header.forEach((key, idx) => {
      raw[key] = values[idx].trim()
    })

    const category = raw['category'] || ''
    const tags = getTagsByCategory(category)

    if (!tags) {
      console.warn(`  [警告] 未知のカテゴリ "${category}" (${raw['name']}) — タグは空で登録します。`)
    }

    records.push({
      id: raw['id'],
      name: raw['name'],
      municipality_code: raw['municipality_code'],
      category,
      address: raw['address'],
      lat: parseFloat(raw['lat']),
      lng: parseFloat(raw['lng']),
      source: raw['source'],
      source_name: raw['source_name'],
      paid: raw['paid'] === 'true',
      frequency_tags: tags ? tags.frequency : [],
      physical_tags: tags ? tags.physical : [],
      career_tags: tags ? tags.career : [],
      field: tags ? tags.field : '',
      role: tags ? tags.role : '',
      estimated: tags !== null,
    })
  }

  return records
}

/**
 * 指定ディレクトリ内の *.csv ファイルを列挙する。
 * ディレクトリが存在しない場合や CSV がない場合は空配列を返す。
 *
 * @param {string} dir
 * @returns {string[]}  CSV ファイルの絶対パスの配列
 */
function listCsvFiles(dir) {
  if (!existsSync(dir)) return []

  const entries = readdirSync(dir)
  return entries
    .filter((name) => name.endsWith('.csv'))
    .map((name) => join(dir, name))
}

function main() {
  const allRecords = []
  let fileCount = 0

  for (const dir of CSV_DIRS) {
    const csvFiles = listCsvFiles(dir)

    for (const filePath of csvFiles) {
      const text = readFileSync(filePath, 'utf8')
      if (!text.trim()) {
        console.warn(`  [スキップ] 空ファイル: ${filePath}`)
        continue
      }

      const records = parseCsv(text, filePath)
      if (records.length > 0) {
        allRecords.push(...records)
        fileCount++
        console.log(`  読み込み: ${filePath} (${records.length} 件)`)
      }
    }
  }

  writeFileSync(OUTPUT_PATH, JSON.stringify(allRecords, null, 2), 'utf8')

  console.log('')
  console.log(`✓ 読み込んだCSVファイル数: ${fileCount}`)
  console.log(`✓ 生成したレコード数: ${allRecords.length}`)
  console.log(`✓ 出力先: public/data/receptacles.json`)
}

main()
