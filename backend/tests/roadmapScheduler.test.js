import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDeterministicSchedule,
  topologicalSortTopics
} from '../src/services/roadmapScheduler.js';

describe('roadmapScheduler deterministic algorithm', () => {
  it('preserves topological prerequisite order even when input order is shuffled', () => {
    const topics = [
      { id: 't3', syllabus_topic_key: 'k3', topic_code: '1.3', order_index: 3, estimated_minutes: 40, prerequisites: ['k2'], status: 'pending', is_hidden: false },
      { id: 't1', syllabus_topic_key: 'k1', topic_code: '1.1', order_index: 1, estimated_minutes: 30, prerequisites: [], status: 'pending', is_hidden: false },
      { id: 't2', syllabus_topic_key: 'k2', topic_code: '1.2', order_index: 2, estimated_minutes: 35, prerequisites: ['k1'], status: 'pending', is_hidden: false }
    ];

    const sorted = topologicalSortTopics(topics, 'normal');
    assert.deepEqual(sorted.map((t) => t.id), ['t1', 't2', 't3']);

    const { assignments, capacityCheck } = computeDeterministicSchedule({
      topics,
      weeklyTemplate: { mon: 45, tue: 45, wed: 45, thu: 45, fri: 45, sat: 45, sun: 45 },
      overridesMap: new Map(),
      examDateTime: '2027-01-20T08:00:00.000Z',
      startDate: '2027-01-10',
      strategy: 'normal'
    });

    assert.equal(capacityCheck.isSufficient, true);
    assert.ok(assignments.get('t1') <= assignments.get('t2'));
    assert.ok(assignments.get('t2') <= assignments.get('t3'));
  });

  it('skips rest days (0 minutes) and respects daily overrides without mutating weekly template', () => {
    // 2027-01-11 is Monday, 2027-01-12 is Tuesday (override 0 min), 2027-01-13 is Wednesday
    const topics = [
      { id: 't1', syllabus_topic_key: 'k1', order_index: 1, estimated_minutes: 45, prerequisites: [], status: 'pending', is_hidden: false },
      { id: 't2', syllabus_topic_key: 'k2', order_index: 2, estimated_minutes: 45, prerequisites: ['k1'], status: 'pending', is_hidden: false }
    ];

    const overrides = new Map([
      ['2027-01-12', { override_date: '2027-01-12', available_minutes: 0 }]
    ]);

    const { assignments } = computeDeterministicSchedule({
      topics,
      weeklyTemplate: { mon: 45, tue: 45, wed: 45, thu: 45, fri: 45, sat: 0, sun: 0 },
      overridesMap: overrides,
      examDateTime: '2027-01-18T08:00:00.000Z',
      startDate: '2027-01-11'
    });

    assert.equal(assignments.get('t1'), '2027-01-11');
    assert.equal(assignments.get('t2'), '2027-01-13'); // Skipped overridden rest day 2027-01-12
  });

  it('keeps completed & skipped topics untouched and detects shortfall with 3 suggestions', () => {
    const topics = [
      { id: 'done', syllabus_topic_key: 'k0', order_index: 1, estimated_minutes: 45, prerequisites: [], status: 'completed', scheduled_date: '2027-01-01', is_hidden: false },
      { id: 'skip', syllabus_topic_key: 'k1', order_index: 2, estimated_minutes: 45, prerequisites: [], status: 'skipped', scheduled_date: '2027-01-02', is_hidden: false },
      { id: 'a1', syllabus_topic_key: 'k2', order_index: 3, estimated_minutes: 60, prerequisites: [], status: 'pending', is_hidden: false },
      { id: 'a2', syllabus_topic_key: 'k3', order_index: 4, estimated_minutes: 60, prerequisites: ['k2'], status: 'pending', is_hidden: false }
    ];

    const { assignments, capacityCheck } = computeDeterministicSchedule({
      topics,
      weeklyTemplate: { mon: 30, tue: 30, wed: 30, thu: 30, fri: 30, sat: 30, sun: 30 },
      overridesMap: new Map(),
      examDateTime: '2027-01-13T08:00:00.000Z',
      startDate: '2027-01-11'
    });

    assert.equal(assignments.has('done'), false);
    assert.equal(assignments.has('skip'), false);
    assert.equal(capacityCheck.isSufficient, false);
    assert.equal(capacityCheck.requiredMinutes, 120);
    assert.equal(capacityCheck.availableMinutes, 60);
    assert.equal(capacityCheck.shortfallMinutes, 60);
    assert.deepEqual(capacityCheck.suggestions, ['increase_time', 'cram_mode', 'skip_topics']);
  });

  it('prioritizes exam-focus topics in cram_exam_focus strategy while preserving prerequisites', () => {
    const topics = [
      { id: 'opt', syllabus_topic_key: 'k_opt', order_index: 1, estimated_minutes: 30, prerequisites: [], is_exam_focus: false, status: 'pending', is_hidden: false },
      { id: 'base', syllabus_topic_key: 'k_base', order_index: 2, estimated_minutes: 30, prerequisites: [], is_exam_focus: false, status: 'pending', is_hidden: false },
      { id: 'focus', syllabus_topic_key: 'k_focus', order_index: 3, estimated_minutes: 30, prerequisites: ['k_base'], is_exam_focus: true, status: 'pending', is_hidden: false }
    ];

    const sorted = topologicalSortTopics(topics, 'cram_exam_focus');
    assert.deepEqual(sorted.map((t) => t.id), ['base', 'focus', 'opt']);
  });
});
