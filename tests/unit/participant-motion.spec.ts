import { afterEach, describe, expect, it, vi } from 'vitest';

import { focusInView, participantDialog, participantTransition } from '@/utils/participantMotion';

function transition(direction: 'forward' | 'back') {
  const baseEl = document.createElement('div');
  const enteringEl = document.createElement('div');
  const leavingEl = document.createElement('div');
  const animation = participantTransition(baseEl, { baseEl, enteringEl, leavingEl, direction });
  return { animation, enteringEl, leavingEl };
}

afterEach(() => vi.unstubAllGlobals());

describe('Participant motion', () => {
  it('moves only the top page on forward and back navigation', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const forward = transition('forward');
    expect(forward.animation.elements[0]).toBe(forward.enteringEl);
    expect(forward.animation.getKeyframes()).toHaveLength(2);
    expect(forward.animation.childAnimations).toHaveLength(0);
    const back = transition('back');
    expect(back.animation.getKeyframes()).toHaveLength(0);
    expect(back.animation.childAnimations[0].elements[0]).toBe(back.leavingEl);
    expect(back.animation.getDuration()).toBeLessThan(forward.animation.getDuration());
    expect(participantDialog().animated).toBe(true);
  });

  it('honors changes in motion preference for navigation, scrolling and dialogs', () => {
    let matches = false;
    vi.stubGlobal('matchMedia', () => ({ matches }));
    const heading = document.createElement('h2');
    heading.focus = vi.fn();
    heading.scrollIntoView = vi.fn();
    focusInView(heading);
    expect(heading.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(heading.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    matches = true;
    focusInView(heading);
    expect(heading.scrollIntoView).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: 'auto' }));
    expect(participantDialog().animated).toBe(false);
    const { animation } = transition('back');
    expect(animation.getDuration()).toBeLessThanOrEqual(1);
    expect(animation.getKeyframes()).toHaveLength(0);
    expect(animation.childAnimations).toHaveLength(0);
  });
});
