import 'server-only';
import { insertEvent } from '../repository/events.js';

const fields = new Set(['result', 'changed_fields', 'roles']);
export async function audit(db, { metadata = {}, ...event }) {
  const safe = Object.fromEntries(Object.entries(metadata).filter(([key]) => fields.has(key)));
  await insertEvent(db, { ...event, metadata: safe });
}
