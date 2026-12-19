/* eslint-disable @typescript-eslint/no-explicit-any */
import { arrayify } from './arrayify';

type Method = 'addEventListener' | 'removeEventListener';
type AnyFunction = (...arg: any) => any;

const eventListener =
  (method: Method) =>
  (
    items: (EventTarget | undefined) | (EventTarget | undefined)[],
    events: string | string[],
    fn: AnyFunction,
    options = {}
  ) => {
    // Normalize array
    if (items instanceof HTMLCollection || items instanceof NodeList) {
      items = Array.from(items);
    }

    events = arrayify(events);
    items = arrayify(items);

    for (const el of items) {
      if (el) {
        for (const ev of events) {
          el[method](ev, fn as EventListener, { capture: false, ...options });
        }
      }
    }
  };

/**
 * Add event(s) to element(s).
 * @param elements DOM-Elements
 * @param events Event names
 * @param fn Callback
 * @param options Optional options
 * @return Array passed arguments
 */
export const on = eventListener('addEventListener');

/**
 * Remove event(s) from element(s).
 * @param elements DOM-Elements
 * @param events Event names
 * @param fn Callback
 * @param options Optional options
 * @return Array passed arguments
 */
export const off = eventListener('removeEventListener');

export type ActivePointer = number | 'mouse' | 'touch';

const eventPoint = (evt: MouseEvent | TouchEvent, pointer?: ActivePointer) => {
  if (!('touches' in evt)) return evt;
  if (typeof pointer !== 'number') return evt.changedTouches?.[0] ?? evt.touches[0];
  return Array.from(evt.changedTouches ?? evt.touches).find((touch) => touch.identifier === pointer);
};

/**
 * Use the changed contact, even if another finger is first in the active touch list.
 */
export const simplifyEvent = (evt: MouseEvent | TouchEvent, pointer?: ActivePointer) => {
  const point = eventPoint(evt, pointer);
  if (!point) return;

  return {
    x: point.clientX,
    y: point.clientY,
    target: point.target as HTMLElement,
    identifier: 'identifier' in point ? point.identifier : undefined
  };
};
