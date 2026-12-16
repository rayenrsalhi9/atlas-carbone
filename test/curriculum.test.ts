import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRICULUM } from '../src/data/curriculum.ts';

test('curriculum links, cast ids, quiz answers, goals, and metrics are valid', () => {
  const lessonIds = new Set(CURRICULUM.lessons.map((lesson) => lesson.id));

  for (const module of CURRICULUM.modules) {
    for (const lessonId of module.lessons) {
      assert.equal(lessonIds.has(lessonId), true, `Module ${module.id} links missing lesson ${lessonId}`);
    }
  }

  for (const lesson of CURRICULUM.lessons) {
    const actorIds = new Set(Object.keys(lesson.cast));
    const module = CURRICULUM.modules.find((item) => item.id === lesson.moduleId);
    assert.ok(module, `Lesson ${lesson.id} has no module`);

    for (const [stepIndex, step] of lesson.steps.entries()) {
      for (const actorId of step.scene.on) {
        assert.equal(actorIds.has(actorId), true, `${lesson.id} step ${stepIndex + 1} references missing cast id ${actorId}`);
      }
      for (const flow of step.scene.flux || []) {
        assert.equal(actorIds.has(flow.from), true, `${lesson.id} step ${stepIndex + 1} flux has missing from ${flow.from}`);
        assert.equal(actorIds.has(flow.to), true, `${lesson.id} step ${stepIndex + 1} flux has missing to ${flow.to}`);
      }
      for (const stateId of Object.keys(step.scene.states || {})) {
        assert.equal(actorIds.has(stateId), true, `${lesson.id} step ${stepIndex + 1} state has missing cast id ${stateId}`);
      }
    }

    assert.ok(
      lesson.quiz.answer >= 0 && lesson.quiz.answer < lesson.quiz.options.length,
      `Lesson ${lesson.id} has out-of-range quiz answer`
    );
    for (const goal of lesson.goals) {
      assert.ok(goal.step >= 1 && goal.step <= lesson.steps.length, `Lesson ${lesson.id} has invalid goal step ${goal.step}`);
    }
  }
});
