import { EventEmitter } from 'events'

declare global {
  // eslint-disable-next-line no-var
  var __sseEmitter: EventEmitter | undefined
}

export const sseEmitter: EventEmitter =
  global.__sseEmitter ?? (global.__sseEmitter = new EventEmitter().setMaxListeners(100))
