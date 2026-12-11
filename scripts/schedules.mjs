/*IA */
import { readFileSync, writeFileSync } from 'node:fs'
import { CEDI_GROUPS, getCediScheduleEntries } from '../src/cediSchedules.js'
import { categories } from '../src/categories.js'

const marker = '-- Catálogos generados'
const base = readFileSync('schema.sql', 'utf8').split(marker)[0]
const quote = text => "'" + text.replaceAll("'", "''") + "'"
const rows = CEDI_GROUPS.flatMap(group => getCediScheduleEntries(group).map(e =>
  `(${quote(group)},${e.day+1},'${e.startTime}','${e.endTime}',${quote(e.subject)})`))
const types = categories.map((c,i) => `(${quote(c.id)},${quote(c.name)},${quote(c.color)},${i})`)
writeFileSync('schema.sql', base + marker + ` con node scripts/schedules.mjs
INSERT INTO cedi_categories(id,name,color,position) VALUES
${types.join(',\n')}
ON CONFLICT(id) DO UPDATE SET name=excluded.name,color=excluded.color,position=excluded.position;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='cedi_events'::regclass AND conname='event_category') THEN
    ALTER TABLE cedi_events ADD CONSTRAINT event_category FOREIGN KEY(category) REFERENCES cedi_categories(id);
  END IF;
END $$;
INSERT INTO cedi_schedules(grupo,weekday,starts,ends,subject) VALUES
${rows.join(',\n')}
ON CONFLICT(grupo,weekday,starts) DO UPDATE SET ends=excluded.ends,subject=excluded.subject;
COMMIT;
`)
//el script toma los horarios y categorías definidos en JavaScript y
//  los transforma automáticamente en datos SQL dentro de schema.sql.