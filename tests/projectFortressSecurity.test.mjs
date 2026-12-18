import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { getThresholdsForSpecies } from '../src/features/pets/evolutionConfig.js';
import { PET_RARITIES } from '../src/features/pets/petCatalogue.js';

test('Project Fortress SQL migration locks down stage, evolution_history, streak_history, and xp_reward_outbox', () => {
  const sql = fs.readFileSync(
    'supabase/migrations/202612180001_project_fortress_security_hardening.sql',
    'utf8',
  );

  // 1. Evolution protection
  assert.match(sql, /Direct stage modification is not permitted/);
  assert.match(sql, /revoke insert on public\.evolution_history from authenticated/i);
  assert.match(sql, /create or replace function public\.evaluate_owned_pet_evolution/i);

  // 2. Streak progression protection
  assert.match(sql, /revoke insert on public\.streak_history from authenticated/i);
  assert.match(sql, /create or replace function public\.record_task_completion_streak/i);
  assert.match(sql, /Invalid future qualifying date/);

  // 3. XP outbox immutability
  assert.match(sql, /Immutable XP outbox fields cannot be modified/);
  assert.match(sql, /create trigger trg_protect_xp_outbox_immutable/i);
});

test('Server SQL evolution thresholds match evolutionConfig.js exactly', () => {
  const sql = fs.readFileSync(
    'supabase/migrations/202612180001_project_fortress_security_hardening.sql',
    'utf8',
  );

  const normal = getThresholdsForSpecies('lion', PET_RARITIES.NORMAL);
  assert.deepEqual(normal, { baby: 0, youngling: 50, adolescent: 150, adult: 350, legendary: 700 });
  assert.match(sql, /array\[0, 50, 150, 350, 700\]/);

  const mythical = getThresholdsForSpecies('phoenix', PET_RARITIES.MYTHICAL);
  assert.deepEqual(mythical, { baby: 0, youngling: 80, adolescent: 220, adult: 500, legendary: 1000 });
  assert.match(sql, /array\[0, 80, 220, 500, 1000\]/);

  const dragon = getThresholdsForSpecies('dragon', PET_RARITIES.MYTHICAL);
  assert.deepEqual(dragon, { baby: 0, youngling: 100, adolescent: 260, adult: 560, legendary: 1100 });
  assert.match(sql, /array\[0, 100, 260, 560, 1100\]/);
});

test('Frontend supabaseDataService no longer performs direct streak_history or evolution_history writes', () => {
  const svc = fs.readFileSync('src/services/supabaseDataService.js', 'utf8');
  assert.equal(svc.includes("from('streak_history').upsert"), false);
  assert.equal(svc.includes("from('streak_history').insert"), false);
  assert.equal(svc.includes("from('evolution_history').upsert"), false);
  assert.equal(svc.includes("from('evolution_history').insert"), false);
  assert.match(svc, /rpc\('record_task_completion_streak'/);
  assert.match(svc, /rpc\('evaluate_owned_pet_evolution'/);
});
