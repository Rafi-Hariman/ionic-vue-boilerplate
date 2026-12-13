import { createAnimation, type Animation, type TransitionOptions } from '@ionic/vue';

export function reducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function focusInView(target?: HTMLElement | null): void {
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView?.({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest', inline: 'nearest' });
}

export function participantDialog(): { cssClass: string; animated: boolean } {
  return { cssClass: 'tamara-confirm-dialog participant-dialog', animated: !reducedMotion() };
}

// Ionic stacks the leaving page on top for back navigation. Animate only the top layer.
export function participantTransition(_base: HTMLElement, options: TransitionOptions): Animation {
  const { enteringEl, leavingEl, direction } = options;
  const page = createAnimation().addElement(enteringEl).beforeRemoveClass('ion-page-invisible');
  if (reducedMotion()) return page.duration(0);
  page.beforeAddClass('participant-entering').afterRemoveClass('participant-entering');
  if (direction === 'back' && leavingEl) {
    const exit = createAnimation()
      .addElement(leavingEl)
      .fromTo('opacity', 1, 0)
      .fromTo('transform', 'translateY(0)', 'translateY(10px)');
    return page.duration(180).easing('ease-in').addAnimation(exit);
  }
  return page
    .duration(260)
    .easing('cubic-bezier(0.2, 0, 0, 1)')
    .fromTo('opacity', 0, 1)
    .fromTo('transform', 'translateY(12px)', 'translateY(0)');
}
