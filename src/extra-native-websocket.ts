import { assert } from '@blackglory/prelude'
import { WebSocketError } from './websocket-error.js'
import { Queue, Emitter } from '@blackglory/structures'
import { SyncDestructor } from 'extra-defer'
import { assertNever } from 'assert-never'

export enum BinaryType {
  Blob
, ArrayBuffer
}

export enum State {
  Closed
, Connecting
, Connected
, Closing
}

enum ReadyState {
  CONNECTING = 0
, OPEN = 1
, CLOSING = 2
, CLOSED = 3
}

type Data =
| string
| Blob
| BufferSource

export class ExtraNativeWebSocket extends Emitter<{
  open: [event: Event]
  message: [event: MessageEvent]
  error: [event: Event]
  close: [event: CloseEvent]
}> {
  private instance?: WebSocket
  private binaryType: BinaryType = BinaryType.Blob
  protected unsentMessages = new Queue<Data>()

  constructor(private createWebSocket: () => WebSocket) {
    super()
  }

  getState(): State {
    if (this.instance) {
      switch (this.instance.readyState) {
        case ReadyState.CONNECTING: return State.Connecting
        case ReadyState.OPEN: return State.Connected
        case ReadyState.CLOSING: return State.Closing
        case ReadyState.CLOSED: return State.Closed
        default: assertNever(this.instance.readyState, 'Unknown state')
      }
    } else {
      return State.Closed
    }
  }

  getBinaryType(): BinaryType {
    return this.binaryType
  }

  setBinaryType(val: BinaryType): void {
    this.binaryType = val

    if (this.instance) {
      switch (val) {
        case BinaryType.Blob: {
          this.instance.binaryType = 'blob'

          break
        }
        case BinaryType.ArrayBuffer: {
          this.instance.binaryType = 'arraybuffer'

          break
        }
        default: assertNever(val, 'Unknown binary type')
      }
    }
  }

  /**
   * @throws {WebSocketError}
   */
  connect(signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      signal?.throwIfAborted()
      assert(this.getState() === State.Closed, 'WebSocket is not closed')

      const self = this
      const ws = this.createWebSocket()
      this.instance = ws

      signal?.addEventListener('abort', abortListener, { once: true })

      const destructor = new SyncDestructor()

      ws.addEventListener('error', errorListener, { once: true })
      destructor.defer(() => ws.removeEventListener('error', errorListener))

      {
        const listener = (event: Event) => this.emit('open', event)
        ws.addEventListener('open', listener)
        destructor.defer(() => ws.removeEventListener('open', listener))
      }

      {
        const listener = (event: MessageEvent) => this.emit('message', event)
        ws.addEventListener('message', listener)
        destructor.defer(() => ws.removeEventListener('message', listener))
      }

      {
        const listener = (event: Event) => this.emit('error', event)
        ws.addEventListener('error', listener)
        destructor.defer(() => ws.removeEventListener('error', listener))
      }

      {
        const listener = (event: CloseEvent) => this.emit('close', event)
        ws.addEventListener('close', listener)
        destructor.defer(() => ws.removeEventListener('close', listener))
      }

      this.setBinaryType(this.binaryType)

      ws.addEventListener('open', openListener, { once: true })

      function abortListener(): void {
        assert(signal)

        ws.removeEventListener('error', errorListener)
        ws.removeEventListener('open', openListener)

        destructor.execute()
        ws.close()

        if (self.instance === ws) self.instance = undefined

        reject(signal.reason)
      }

      function errorListener(event: Event): void {
        signal?.removeEventListener('abort', abortListener)
        ws.removeEventListener('open', openListener)

        ws.addEventListener('close', closeListener, { once: true })

        function closeListener(event: CloseEvent): void {
          destructor.execute()

          if (self.instance === ws) self.instance = undefined

          reject(new WebSocketError(event.code, event.reason))
        }
      }

      function openListener(event: Event): void {
        signal?.removeEventListener('abort', abortListener)
        ws.removeEventListener('error', errorListener)

        while (self.unsentMessages.size) {
          const message = self.unsentMessages.dequeue()!
          self.send(message)
        }
        resolve()
      }
    })
  }

  close(code?: number, reason?: string): Promise<void> {
    return new Promise<void>(resolve => {
      const self = this

      const ws = this.instance
      if (!ws) return resolve()

      switch (this.getState()) {
        case State.Closed: {
          resolve()

          break
        }
        case State.Closing: {
          ws.addEventListener('close', closeListener, { once: true })

          break
        }
        default: {
          ws.addEventListener('close', closeListener, { once: true })
          ws.close(code, reason)
        }
      }

      function closeListener(): void {
        if (self.instance === ws) self.instance = undefined

        resolve()
      }
    })
  }

  send(data: Data): void {
    if (this.getState() === State.Connected) {
      assert(this.instance, 'WebSocket is not created')

      this.instance.send(data)
    } else {
      this.unsentMessages.enqueue(data)
    }
  }
}
