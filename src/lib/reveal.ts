import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config';
import { prefersReducedMotion } from './glassPointer';

gsap.registerPlugin(ScrollTrigger);

export function useReveal(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const groups = root.querySelectorAll<HTMLElement>('[data-reveal-group]');
      const groupedItems = new Set<HTMLElement>();

      groups.forEach((group) => {
        const items = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
        if (items.length === 0) return;
        items.forEach((item) => groupedItems.add(item));

        gsap.set(items, {
          opacity: 0,
          y: MOTION.reveal.y,
          filter: `blur(${MOTION.reveal.blur}px)`,
        });

        gsap.to(items, {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: MOTION.reveal.duration,
          stagger: MOTION.reveal.stagger,
          ease: MOTION.reveal.ease,
          clearProps: 'willChange,transform,filter',
          onStart: () => {
            items.forEach((el) => {
              el.style.willChange = 'transform, opacity, filter';
            });
          },
          scrollTrigger: {
            trigger: group,
            start: MOTION.reveal.start,
            once: true,
          },
        });
      });

      const singles = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
        (el) => !groupedItems.has(el)
      );

      singles.forEach((el) => {
        gsap.set(el, {
          opacity: 0,
          y: MOTION.reveal.y,
          filter: `blur(${MOTION.reveal.blur}px)`,
        });

        gsap.to(el, {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: MOTION.reveal.duration,
          ease: MOTION.reveal.ease,
          clearProps: 'willChange,transform,filter',
          onStart: () => {
            el.style.willChange = 'transform, opacity, filter';
          },
          scrollTrigger: {
            trigger: el,
            start: MOTION.reveal.start,
            once: true,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, [ref]);
}

interface WordRevealOptions {
  onMount?: boolean;
  ready?: boolean;
  delay?: number;
}

export function useWordReveal(
  ref: RefObject<HTMLElement | null>,
  options: WordRevealOptions = {}
): void {
  const { onMount = false, ready = true, delay = 0 } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const originalText = (el.dataset.originalText ?? el.textContent ?? '').trim();
    if (!el.dataset.originalText) {
      el.dataset.originalText = originalText;
    }

    if (!el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', originalText);
    }

    const spans: HTMLSpanElement[] = [];

    const splitNode = (node: Node): Node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent ?? '';
        const frag = document.createDocumentFragment();
        const parts = text.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(' '));
          } else {
            const span = document.createElement('span');
            span.textContent = part;
            span.setAttribute('aria-hidden', 'true');
            span.style.display = 'inline-block';
            span.style.whiteSpace = 'pre';
            span.style.opacity = '0';
            span.style.transform = 'translateY(28px)';
            span.style.filter = 'blur(7px)';
            spans.push(span);
            frag.appendChild(span);
          }
        });
        return frag;
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false) as HTMLElement;
        node.childNodes.forEach((child) => {
          clone.appendChild(splitNode(child));
        });
        return clone;
      }

      return node.cloneNode(true);
    };

    const initialHTML = el.dataset.initialHtml ?? el.innerHTML;
    if (!el.dataset.initialHtml) {
      el.dataset.initialHtml = initialHTML;
    }

    const rebuilt = document.createDocumentFragment();
    const temp = document.createElement('div');
    temp.innerHTML = initialHTML;
    Array.from(temp.childNodes).forEach((child) => {
      rebuilt.appendChild(splitNode(child));
    });
    el.innerHTML = '';
    el.appendChild(rebuilt);

    if (!ready) {
      return () => {
        el.innerHTML = initialHTML;
      };
    }

    const ctx = gsap.context(() => {
      if (spans.length === 0) return;

      spans.forEach((s) => {
        s.style.willChange = 'transform, opacity, filter';
      });

      const animConfig: gsap.TweenVars = {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.9,
        stagger: 0.11,
        delay,
        ease: 'power3.out',
        clearProps: 'willChange,transform,filter',
      };

      if (!onMount) {
        animConfig.scrollTrigger = {
          trigger: el,
          start: 'top 85%',
          once: true,
        };
      }

      gsap.to(spans, animConfig);
    }, el);

    return () => {
      ctx.revert();
      el.innerHTML = initialHTML;
    };
  }, [ref, onMount, ready, delay]);
}

export function useWordScrub(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const initialHTML = el.dataset.initialHtml ?? el.innerHTML;
    if (!el.dataset.initialHtml) {
      el.dataset.initialHtml = initialHTML;
    }
    const fullText = (el.textContent ?? '').trim();
    if (!el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', fullText);
    }

    const words = fullText.split(/\s+/).filter(Boolean);
    const frag = document.createDocumentFragment();
    const spans: HTMLSpanElement[] = [];

    words.forEach((word, index) => {
      const span = document.createElement('span');
      span.textContent = word;
      span.setAttribute('aria-hidden', 'true');
      span.style.display = 'inline-block';
      span.style.whiteSpace = 'pre';
      span.style.opacity = '0.18';
      spans.push(span);
      frag.appendChild(span);
      if (index < words.length - 1) {
        frag.appendChild(document.createTextNode(' '));
      }
    });

    el.innerHTML = '';
    el.appendChild(frag);

    const ctx = gsap.context(() => {
      gsap.to(spans, {
        opacity: 1,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          end: 'bottom 45%',
          scrub: true,
        },
      });
    }, el);

    return () => {
      ctx.revert();
      el.innerHTML = initialHTML;
    };
  }, [ref]);
}
