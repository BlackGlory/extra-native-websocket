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

      this.setBinaryType(this.binaryType)

      const connectEventListenerDestructor = new SyncDestructor()

      if (signal) {
        signal.addEventListener('abort', connectAbortListener, { once: true })
        connectEventListenerDestructor.defer(() => {
          signal.removeEventListener('abort', connectAbortListener)
        })
      }

      ws.addEventListener('error', connectErrorListener, { once: true })
      connectEventListenerDestructor.defer(() => {
        ws.removeEventListener('error', connectErrorListener)
      })

      ws.addEventListener('open', connectOpenListener, { once: true })
      connectEventListenerDestructor.defer(() => {
        ws.removeEventListener('open', connectOpenListener)
      })

      const eventForwardingDestructor = new SyncDestructor()

      ws.addEventListener('open', openEventForwarder)
      eventForwardingDestructor.defer(() => {
        ws.removeEventListener('open', openEventForwarder)
      })

      ws.addEventListener('message', messageEventForwarder)
      eventForwardingDestructor.defer(() => {
        ws.removeEventListener('message', messageEventForwarder)
      })

      ws.addEventListener('error', errorEventForwarder)
      eventForwardingDestructor.defer(() => {
        ws.removeEventListener('error', errorEventForwarder)
      })

      ws.addEventListener('close', closeEventForwarder)
      eventForwardingDestructor.defer(() => {
        ws.removeEventListener('close', closeEventForwarder)
      })

      function connectAbortListener(): void {
        assert(signal)

        connectEventListenerDestructor.execute()
        eventForwardingDestructor.execute()

        ws.close()

        if (self.instance === ws) self.instance = undefined

        reject(signal.reason)
      }

      function connectErrorListener(event: Event): void {
        connectEventListenerDestructor.execute()
        eventForwardingDestructor.execute()

        ws.addEventListener('close', closeListener, { once: true })

        function closeListener(event: CloseEvent): void {
          if (self.instance === ws) self.instance = undefined

          reject(new WebSocketError(event.code, event.reason))
        }
      }

      function connectOpenListener(event: Event): void {
        connectEventListenerDestructor.execute()

        while (self.unsentMessages.size) {
          const message = self.unsentMessages.dequeue()!
          self.send(message)
        }
        resolve()
      }

      function openEventForwarder(event: Event): void {
        self.emit('open', event)
      }

      function messageEventForwarder(event: MessageEvent): void {
        self.emit('message', event)
      }

      function errorEventForwarder(event: Event) {
        self.emit('error', event)
      }

      function closeEventForwarder(event: CloseEvent): void {
        self.emit('close', event)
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
