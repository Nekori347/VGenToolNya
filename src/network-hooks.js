import { classifyStreamRequest } from './read-gate.js';

// The three proven native FormData routes. Never inspect credentials or payload bytes.
function nativeUploadEndpoint(url) {
    if (typeof url !== 'string') return false;
    const base = ['https://api.vgen.co/', 'https://vgen.co/api/', '/api/'].find(prefix => url.startsWith(prefix));
    if (!base) return false;
    const endpoint = url.slice(base.length);
    if (endpoint === 'commission/final-delivery-file') return 'files';
    return endpoint === 'commission/verified-media' || endpoint === 'discoverability/portfolio/media' ? 'media' : false;
}

async function responseJSON(response) {
    try { return await response?.clone?.().json?.(); } catch { return null; }
}

export class ChatNetworkHooks {
    constructor({ onNativeUpload, windowObject = globalThis, readGate, onConfirmedReaction, resolveReactionChannel, resolveReplyChannel, refreshNativeBoundary, onConfirmedReply, onDiagnosticEvent = () => {} } = {}) {
        this.window = windowObject;
        this.onNativeUpload = onNativeUpload;
        this.readGate = readGate;
        this.onConfirmedReaction = onConfirmedReaction;
        this.resolveReactionChannel = resolveReactionChannel;
        this.resolveReplyChannel = resolveReplyChannel;
        this.refreshNativeBoundary = refreshNativeBoundary;
        this.onConfirmedReply = onConfirmedReply;
        this.onDiagnosticEvent = onDiagnosticEvent;
        this.uploadEnabled = false;
        this.readEnabled = false;
        this.diagnosticsEnabled = false;
        this.httpNatives = null;
        this.realtimeNatives = null;
        this.xhrMeta = new WeakMap();
    }

    configureUpload(enabled) {
        this.uploadEnabled = !!enabled && typeof this.onNativeUpload === 'function';
        this.#sync();
    }

    configureRead(enabled) {
        this.readEnabled = Boolean(enabled);
        this.#sync();
    }

    configureDiagnostics(enabled) {
        this.diagnosticsEnabled = Boolean(enabled);
        this.#sync();
    }

    #sync() {
        const chat = this.readEnabled || this.diagnosticsEnabled;
        if (this.httpNatives && this.httpNatives.chat !== chat) this.#restoreHTTP();
        if (chat || this.uploadEnabled) this.#installHTTP(chat);
        else this.#restoreHTTP();
        if (this.diagnosticsEnabled) this.#installRealtime();
        else this.#restoreRealtime();
    }

    #installHTTP(chat) {
        if (this.httpNatives) return;
        const windowObject = this.window;
        const nativeFetch = windowObject.fetch;
        const XHR = chat ? windowObject.XMLHttpRequest : undefined;
        this.httpNatives = {
            chat, fetch: nativeFetch,
            XHR,
            open: XHR?.prototype?.open,
            send: XHR?.prototype?.send,
            abort: XHR?.prototype?.abort,
        };
        if (typeof nativeFetch === 'function') {
            const runtime = this;
            windowObject.fetch = function vgenNyaFetch(input, init = {}) {
                const rawURL = typeof input === 'string' || input instanceof URL ? String(input) : input?.url;
                const method = init.method || input?.method || 'GET';
                const uploadKind = runtime.uploadEnabled && method === 'POST' && windowObject.FormData && init.body instanceof windowObject.FormData &&
                    nativeUploadEndpoint(rawURL);
                if (uploadKind) {
                    const result = nativeFetch.apply(this, arguments);
                    try { runtime.onNativeUpload(init.body, result, uploadKind); } catch { /* feedback is optional */ }
                    return result;
                }
                if (!runtime.readEnabled && !runtime.diagnosticsEnabled) return nativeFetch.apply(this, arguments);
                const classification = classifyStreamRequest(method, rawURL, windowObject.location?.href);
                if ((classification.kind === 'other' || !runtime.readGate.enabled && classification.kind !== 'query') && !runtime.diagnosticsEnabled) return nativeFetch.apply(this, arguments);
                const boundary = runtime.#responseContext(classification, method);
                const revision = ++runtime.readGate.revision;
                const perform = (reason = 'native') => {
                    runtime.#event('http.request', { method: String(method).toUpperCase(), kind: classification.kind, cid: classification.cid, reason });
                    const result = nativeFetch.apply(this, arguments);
                    Promise.resolve(result).then(async (response) => {
                        const raw = response?.ok && ['message','query'].includes(classification.kind) ? await responseJSON(response) : null;
                        runtime.#finish(classification, response?.ok, raw, boundary, method, revision);
                        runtime.#event('http.response', { status: response?.status, kind: classification.kind, cid: classification.cid });
                    }, (error) => {
                        runtime.#event('http.error', { kind: classification.kind, name: error?.name || 'Error' });
                    });
                    return result;
                };
                if (runtime.readEnabled && classification.kind === 'read') {
                    const inputBody = init.body === undefined && typeof input?.clone === 'function';
                    if (inputBody) return input.clone().text().catch(() => null).then(body => runtime.readGate.interceptRead({cid:classification.cid,body,perform}));
                    return runtime.readGate.interceptRead({ cid: classification.cid, body: init.body, perform });
                }
                return perform();
            };
            Object.setPrototypeOf(windowObject.fetch, nativeFetch);
        }
        if (XHR?.prototype && typeof this.httpNatives.open === 'function' && typeof this.httpNatives.send === 'function') {
            const runtime = this;
            XHR.prototype.open = function vgenNyaOpen(method, url) {
                runtime.xhrMeta.get(this)?.cancel?.();
                runtime.xhrMeta.set(this, { method, url });
                return runtime.httpNatives.open.apply(this, arguments);
            };
            XHR.prototype.abort = function vgenNyaAbort() {
                const cancel = runtime.xhrMeta.get(this)?.cancel;
                if (cancel) return cancel();
                return runtime.httpNatives.abort.call(this);
            };
            XHR.prototype.send = function vgenNyaSend(body) {
                const xhr = this;
                const meta = runtime.xhrMeta.get(xhr) || {};
                if (!runtime.readEnabled && !runtime.diagnosticsEnabled) return runtime.httpNatives.send.call(xhr, body);
                const classification = classifyStreamRequest(meta.method, meta.url, windowObject.location?.href);
                if ((classification.kind === 'other' || !runtime.readGate.enabled && classification.kind !== 'query') && !runtime.diagnosticsEnabled) return runtime.httpNatives.send.call(xhr, body);
                const boundary = runtime.#responseContext(classification, meta.method);
                const revision = ++runtime.readGate.revision;
                const perform = (reason = 'native') => {
                    delete meta.cancel;
                    runtime.#event('http.request', { method: String(meta.method || 'GET').toUpperCase(), kind: classification.kind, cid: classification.cid, reason });
                    const onLoad = () => {
                        let raw = null;
                        if (['message','query'].includes(classification.kind) && xhr.status >= 200 && xhr.status < 300) {
                            try { raw = xhr.responseType === 'json' ? xhr.response : JSON.parse(xhr.responseText || 'null'); } catch { /* metadata only */ }
                        }
                        runtime.#finish(classification, xhr.status >= 200 && xhr.status < 300, raw, boundary, meta.method, revision);
                        runtime.#event('http.response', { status: xhr.status, kind: classification.kind, cid: classification.cid });
                    };
                    xhr.addEventListener?.('load', onLoad, { once: true });
                    if (classification.kind === 'read' && reason === 'manual-click') xhr.addEventListener?.('loadend', () => {
                        xhr.removeEventListener('load', onLoad);
                    }, { once: true });
                    return runtime.httpNatives.send.call(xhr, body);
                };
                if (runtime.readEnabled && classification.kind === 'read') {
                    // An authorized read calls native XHR.send immediately,
                    // which returns undefined. Only held reads return a Promise.
                    void Promise.resolve(runtime.readGate.interceptRead({
                        cid: classification.cid,
                        body,
                        perform,
                        onHold: cancel => { meta.cancel = cancel; },
                        cancel: () => {
                            delete meta.cancel;
                            let observed = false;
                            const observe = () => { observed = true; };
                            xhr.addEventListener('abort', observe);
                            runtime.httpNatives.abort.call(xhr);
                            xhr.removeEventListener('abort', observe);
                            if (!observed) {
                                xhr.dispatchEvent(new Event('abort'));
                                xhr.dispatchEvent(new Event('loadend'));
                            }
                        },
                    })).catch(() => {});
                    return undefined;
                }
                return perform();
            };
        }
    }

    #responseContext(classification, method) {
        const gate = this.readGate;
        if (String(method).toUpperCase() !== 'POST' || !gate?.enabled) return null;
        if (classification.kind === 'message') {
            const channel = this.resolveReplyChannel?.(classification.cid);
            if (channel && this.refreshNativeBoundary?.(classification.cid, channel) === false) return null;
            return { channel, accountRevision: gate.accountRevision };
        }
        if (classification.kind !== 'reaction') return null;
        const known = classification.cid || gate.channelForMessage(classification.messageId);
        const channel = this.resolveReactionChannel?.(classification.messageId, known);
        if (channel && known && (channel.cid || channel.type + ':' + channel.id) !== known) return null;
        const cid = classification.cid = known || channel?.cid || (channel?.type && channel?.id ? channel.type + ':' + channel.id : null);
        if (!cid || channel && this.refreshNativeBoundary?.(cid, channel) === false) return null;
        const id = gate.latest.get(cid)?.id;
        return id ? { id, channel, accountRevision: gate.accountRevision } : null;
    }

    #finish(classification, ok, raw, boundary, method, revision) {
        if (!ok || !this.readGate) return;
        if (classification.kind === 'message' && boundary) {
            const gate = this.readGate, cid = classification.cid;
            const message = raw?.message || raw?.event?.message;
            const channel = boundary.channel || this.resolveReplyChannel?.(cid);
            if (!message?.id || !gate.enabled || gate.accountRevision !== boundary.accountRevision) return;
            if (channel && this.refreshNativeBoundary?.(cid, channel) === false) return;
            gate.confirmReply(cid, message, this.onConfirmedReply && (() => this.onConfirmedReply(cid, channel)));
        }
        if (classification.kind === 'reaction' && String(method).toUpperCase() === 'POST' && boundary) {
            const cid = classification.cid;
            const gate = this.readGate;
            if (!gate.enabled || gate.accountRevision !== boundary.accountRevision) return;
            if (boundary.channel && this.refreshNativeBoundary?.(cid, boundary.channel) === false) return;
            if (gate.latest.get(cid)?.id !== boundary.id) return;
            if (this.onConfirmedReaction) this.onConfirmedReaction(cid, boundary.channel);
            else gate.confirmReaction(cid, boundary.id);
        }
        if (classification.kind === 'query') this.readGate.observeQuery(raw, revision, classification.account || this.readGate.account);
    }

    #restoreHTTP() {
        if (!this.httpNatives) return;
        const { fetch, XHR, open, send, abort } = this.httpNatives;
        if (fetch) this.window.fetch = fetch;
        if (XHR?.prototype) {
            if (open) XHR.prototype.open = open;
            if (send) XHR.prototype.send = send;
            if (abort) XHR.prototype.abort = abort;
        }
        this.httpNatives = null;
        this.xhrMeta = new WeakMap();
    }

    #installRealtime() {
        if (this.realtimeNatives) return;
        const NativeWebSocket = this.window.WebSocket;
        const NativeEventSource = this.window.EventSource;
        this.realtimeNatives = { WebSocket: NativeWebSocket, EventSource: NativeEventSource };
        const runtime = this;
        if (typeof NativeWebSocket === 'function') {
            function DiagnosticWebSocket(url, protocols) {
                const socket = protocols === undefined ? new NativeWebSocket(url) : new NativeWebSocket(url, protocols);
                socket.addEventListener?.('open', () => runtime.#event('websocket.connect', {}));
                socket.addEventListener?.('close', (event) => runtime.#event('websocket.disconnect', { code: event.code }));
                socket.addEventListener?.('message', () => runtime.#event('websocket.message', {}));
                return socket;
            }
            DiagnosticWebSocket.prototype = NativeWebSocket.prototype;
            Object.setPrototypeOf(DiagnosticWebSocket, NativeWebSocket);
            for (const key of ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED']) {
                if (key in NativeWebSocket) Object.defineProperty(DiagnosticWebSocket, key, { value: NativeWebSocket[key] });
            }
            this.window.WebSocket = DiagnosticWebSocket;
        }
        if (typeof NativeEventSource === 'function') {
            function DiagnosticEventSource(url, options) {
                const source = new NativeEventSource(url, options);
                source.addEventListener?.('open', () => runtime.#event('sse.connect', {}));
                source.addEventListener?.('error', () => runtime.#event('sse.error', {}));
                return source;
            }
            DiagnosticEventSource.prototype = NativeEventSource.prototype;
            Object.setPrototypeOf(DiagnosticEventSource, NativeEventSource);
            this.window.EventSource = DiagnosticEventSource;
        }
    }

    #restoreRealtime() {
        if (!this.realtimeNatives) return;
        if (this.realtimeNatives.WebSocket) this.window.WebSocket = this.realtimeNatives.WebSocket;
        if (this.realtimeNatives.EventSource) this.window.EventSource = this.realtimeNatives.EventSource;
        this.realtimeNatives = null;
    }

    #event(type, data) {
        if (this.diagnosticsEnabled) this.onDiagnosticEvent({ type, at: new Date().toISOString(), ...data });
    }

    dispose() {
        this.uploadEnabled = false;
        this.readEnabled = false;
        this.diagnosticsEnabled = false;
        this.#restoreRealtime();
        this.#restoreHTTP();
        this.readGate?.cancelAll('network-hooks-disposed');
    }
}
