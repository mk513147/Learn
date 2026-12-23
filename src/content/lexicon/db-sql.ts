import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: db.relational, db.sql-basics, db.postgres, db.design, db.relationships, db.normalisation. */
export const dbSqlConcepts: Concept[] = [
  { id: 'sql-aggregates', label: 'GROUP BY and aggregates', taughtIn: 'db.sql-basics', plain: 'Functions such as COUNT and SUM turn many rows into one value. GROUP BY gives one such value per group.', prose: [/\bGROUP BY\b/, /\bHAVING\b/] },
  { id: 'sql-returning', label: 'RETURNING', taughtIn: 'db.postgres', plain: 'A part added to INSERT or UPDATE so it sends back values from the rows it changed, such as the new id.', prose: [/\bRETURNING\b/] },
  { id: 'db-constraints', label: 'UNIQUE, CHECK and NOT NULL constraints', taughtIn: 'db.design', plain: 'Rules the database enforces on a column for every program: UNIQUE (no repeats), CHECK (a condition) and NOT NULL (a value is required).', prose: [/\b(CHECK|UNIQUE|not-null) constraints?\b/i] },
  { id: 'surrogate-key', label: 'surrogate and natural keys', taughtIn: 'db.design', plain: 'A surrogate key is a made-up id with no meaning, such as 1, 2, 3. A natural key comes from the real world, such as an email address.', prose: [/\b(surrogate|natural) keys?\b/i] },
  { id: 'join-table', label: 'join table', taughtIn: 'db.relationships', plain: 'A table whose rows each hold one pair of foreign keys, such as (note 10, tag 3). It stores a many-to-many relationship.', prose: [/\bjoin tables?\b/i, /\bjunction tables?\b/i] },
  { id: 'on-delete', label: 'ON DELETE: CASCADE, RESTRICT, SET NULL', taughtIn: 'db.relationships', plain: 'What happens to child rows when their parent row is deleted: refuse (RESTRICT), delete them too (CASCADE) or clear their link (SET NULL).', prose: [/\bON DELETE\b/, /\bCASCADE\b/, /\bSET NULL\b/] },
  { id: 'anomalies', label: 'update, insert and delete anomalies', taughtIn: 'db.normalisation', plain: 'Problems caused by storing one fact in several places: copies that disagree, facts with nowhere to go, and facts lost by accident.', prose: [/\b(update|insert|insertion|delete|deletion) anomal(y|ies)\b/i] },
];
