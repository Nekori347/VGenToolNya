function parseJSON(value) {
    if (!value) return null;
    if (typeof value === 'object' && !(value instanceof ArrayBuffer)) return value;
    try { return JSON.parse(String(value)); } catch { return null; }
}

export function channelIdFromURL(value, base = 'https://vgen.co/') {
    try {
        const pathname = new URL(String(value || ''), base).pathname;
        const match = pathname.match(/\/channels\/([^/]+)\/([^/]+)(?:\/|$)/i);
        return match ? `${decodeURIComponent(match[1])}:${decodeURIComponent(match[2])}` : null;
    } catch { return null; }
}

export function classifyStreamRequest(method, value, base = 'https://vgen.co/') {
    try {
        const parsed = new URL(String(value || ''), base);
        if (!/(^|\.)stream-io-api\.com$/i.test(parsed.hostname)) return { kind: 'other', cid: null };
        const upper = String(method || 'GET').toUpperCase();
        const cid = channelIdFromURL(parsed.href, base);
        if (upper === 'POST' && /\/channels(?:\/[^/]+\/[^/]+\/query)?\/?$/i.test(parsed.pathname)) return { kind: 'query', cid, account: parsed.searchParams.get('user_id') };
        if (upper === 'POST' && /\/channels\/(?:[^/]+\/[^/]+\/read|read)$/i.test(parsed.pathname)) return { kind: 'read', cid: cid || '@all' };
        if (upper === 'POST' && /\/channels\/[^/]+\/[^/]+\/message$/i.test(parsed.pathname)) return { kind: 'message', cid };
        const reaction = parsed.pathname.match(/\/messages\/([^/]+)\/reaction(?:\/[^/]+)?$/i);
        if (reaction && /^(POST|DELETE)$/.test(upper)) return { kind: 'reaction', cid, messageId: decodeURIComponent(reaction[1]) };
        return { kind: 'other', cid };
    } catch { return { kind: 'other', cid: null }; }
}

const time = value => value == null ? NaN : new Date(value).getTime();
const messageTime = message => time(message?.created_at ?? message?.createdAt);
const sender = message => message?.user?.id || message?.user_id || message?.senderId;
const currentUser = channel => channel?.getClient?.()?.userID || channel?.getClient?.()?.user?.id;
const topLevel = message => message?.id && !(message.parent_id || message.parentId) &&
    !['system', 'deleted', 'error', 'ephemeral'].includes(message.type) && message.status !== 'sending';

export class ReadGate {
    constructor({ enabled = false } = {}) {
        this.enabled = Boolean(enabled);
        this.latest = new Map();
        this.pending = new Map();
        this.manualPermits = new Map();
        this.replyBoundaries = new Map();
        this.confirmations = new Map();
        this.reads = new Map();
        this.messageChannels = new Map();
        this.revision = 0;
        this.account = '';
        this.onChange = (_cid) => {};
    }

    configure({ enabled = this.enabled, resumeStartup = false } = {}) {
        const wasEnabled = this.enabled;
        this.enabled = Boolean(enabled);
        if (wasEnabled && !this.enabled) {
            if (resumeStartup) for (const cid of this.pending.keys()) this.#release(cid, 'native');
            this.cancelAll('read-control-disabled');
        }
    }

    channelForMessage(messageId) {
        const wanted = String(messageId || '');
        if (!wanted) return null;
        return this.messageChannels.get(wanted)?.cid || null;
    }

    rememberMessage(cid, message) {
        if (!cid || !topLevel(message)) return;
        this.messageChannels.set(message.id, { cid, time: messageTime(message) });
        if (this.messageChannels.size > 6000) this.messageChannels.delete(this.messageChannels.keys().next().value);
    }

    observeLatest(cid, message, chronological = false) {
        if (!cid || !topLevel(message)) return;
        this.rememberMessage(cid, message);
        const current = this.latest.get(cid);
        const createdAt = message.created_at || message.createdAt || null;
        if (current?.createdAt && createdAt && current.id !== String(message.id)) {
            const order = time(createdAt) - time(current.createdAt);
            if (order < 0 || order === 0 && !chronological) return;
        }
        this.latest.set(cid, { id: String(message.id), createdAt: message.created_at || message.createdAt || null, senderId: message.user?.id || message.senderId || null });
        if (!current) for (const entry of this.pending.get(cid) || []) entry.targetId ||= String(message.id);
        if (current?.id && current.id !== String(message.id)) this.replyBoundaries.delete(cid);
    }

    setAccount(account) {
        if (this.account && account !== this.account) {
            this.accountRevision = ++this.revision;
            this.cancelAll('account-changed');
            this.latest.clear();
            this.reads.clear();
            this.messageChannels.clear();
        }
        this.account = account;
    }

    #compare(cid, cursor, id, at) {
        if (!cursor) return 'unknown';
        if (cursor.first === id) return 'unread';
        if (cursor.id === id) return 'read';
        const edge = this.messageChannels.get(cursor.id);
        if (cursor.id && edge?.cid !== cid) return at > cursor.at ? 'unread' : 'unknown';
        const limit = edge?.cid === cid ? edge.time : cursor.at;
        if (!Number.isFinite(at) || !Number.isFinite(limit)) return 'unknown';
        if (at < limit || !cursor.id && !cursor.first && at === limit) return 'read';
        return at > limit ? 'unread' : 'unknown';
    }

    #cursor(read) {
        return {
            id: read.last_read_message_id, first: read.first_unread_message_id,
            at: time(read.last_read_at || read.last_read), unread: read.unread_messages,
        };
    }

    #apply(cid, user, cursor, revision, eventAt = NaN, rewind = false) {
        if (!cid || !user || !(cursor.id || cursor.first || Number.isFinite(cursor.at))) return;
        const key = JSON.stringify([cid, user]), previous = this.reads.get(key);
        if (previous && (previous.revision > revision ||
            Number.isFinite(eventAt) && eventAt < previous.eventAt ||
            !rewind && Number.isFinite(cursor.at) && cursor.at < previous.at)) return;
        const value = { ...cursor, revision, eventAt: Number.isFinite(eventAt) ? eventAt : previous?.eventAt,
            unreadEventRevision: rewind && Number.isFinite(eventAt) ? revision : previous?.unreadEventRevision };
        this.reads.set(key, value);
        if (this.reads.size > 4000) this.reads.delete(this.reads.keys().next().value);
        if (user === this.account) {
            const covers = id => !!id && this.#compare(cid, value, id, this.messageChannels.get(id)?.time) === 'read';
            const entries = this.pending.get(cid) || [], remaining = entries.filter(entry => !covers(entry.targetId));
            for (const entry of entries) if (covers(entry.targetId)) entry.cancel('server-read-confirmed');
            if (remaining.length) this.pending.set(cid, remaining); else this.pending.delete(cid);
            const inflight = this.confirmations.get(cid);
            if (inflight && covers(inflight.targetId)) this.confirmServerRead(cid, inflight);
        }
        if (!previous || previous.id !== value.id || previous.at !== value.at || previous.first !== value.first || previous.unread !== value.unread)
            this.onChange(cid);
    }

    observeReadEvent(channel, event, cid = channel?.cid) {
        const type = event?.type, rewind = type === 'notification.mark_unread';
        if (!rewind && type !== 'message.read' && type !== 'notification.mark_read') return;
        if (!this.account && currentUser(channel)) this.setAccount(currentUser(channel));
        const user = event.user?.id || event.user_id || (type.startsWith('notification.') ? this.account : '');
        if (rewind && user !== this.account) return;
        const cursor = this.#cursor({ ...event, last_read: event.last_read ?? (rewind ? undefined : event.created_at) });
        if (rewind && cursor.unread == null) cursor.unread = 1;
        if (!rewind && cursor.unread == null) cursor.unread = 0;
        this.#apply(cid, user, cursor, ++this.revision, time(event.created_at), rewind);
    }

    observeQuery(raw, revision, account) {
        if (!account || this.account && account !== this.account || revision < this.accountRevision) return;
        if (!this.account) this.setAccount(account);
        for (const result of raw?.channels || [raw]) {
            const channel = result?.channel;
            const cid = channel?.cid || (channel?.type && channel?.id && channel.type + ':' + channel.id);
            if (!cid || !Array.isArray(result.read)) continue;
            for (const message of result.messages || []) this.observeLatest(cid, message);
            for (const entry of result.read) {
                const cursor = this.#cursor(entry);
                this.#apply(cid, entry.user?.id || entry.user_id, cursor, revision, NaN, cursor.unread > 0);
            }
        }
    }

    #entry(channel, user, fallback) {
        return this.reads.get(JSON.stringify([channel.cid, user])) ??
            (fallback && this.#cursor(fallback));
    }

    readStatus(channel, message) {
        const self = currentUser(channel), author = sender(message);
        if (!self || !author || !topLevel(message)) return { direction: 'unknown', status: 'unknown' };
        const incoming = author !== self;
        const readers = channel.state?.read || {};
        const statusFor = user => this.#compare(channel.cid, this.#entry(channel, user, readers[user]), message.id, messageTime(message));
        if (incoming) return { direction: 'incoming', status: statusFor(self) };
        const members = new Set([...Object.keys(readers), ...Object.keys(channel.state?.members || {})]);
        members.delete(self);
        const outcomes = [...members].map(statusFor);
        return { direction: 'outgoing', status: outcomes.includes('read') ? 'read' : outcomes.includes('unread') ? 'unread' : 'unknown' };
    }

    unread(channel, eventMessage) {
        const self = currentUser(channel), known = this.reads.get(JSON.stringify([channel.cid, self]));
        if (!known) return channel.state?.unreadCount > 0;
        const messages = channel.state?.latestMessages?.length ? channel.state.latestMessages : channel.state?.messages || [];
        const incoming = [...messages, eventMessage].filter(message => topLevel(message) && sender(message) && sender(message) !== self);
        const states = incoming.map(message => this.#compare(channel.cid, known, message.id, messageTime(message)));
        if (states.includes('unread')) return true;
        return known.unread > 0;
    }

    interceptRead({ cid, body, perform, cancel, onHold }) {
        if (!this.enabled || !cid) return perform('native');
        const requestedId = parseJSON(body)?.message_id;
        const latest = this.latest.get(cid);
        const manual = this.manualPermits.get(cid);
        if (manual && requestedId === manual.targetId) {
            this.manualPermits.delete(cid);
            return perform(manual.reason);
        }
        const reply = this.replyBoundaries.get(cid);
        if (reply && latest?.id === reply.targetId && (!requestedId || requestedId === reply.targetId)) {
            this.replyBoundaries.delete(cid);
            return perform('confirmed-reply-boundary');
        }
        return new Promise((resolve, reject) => {
            const entry = {
                requestedId, targetId: requestedId || latest?.id,
                release: (reason) => Promise.resolve().then(() => perform(reason)).then(resolve, reject),
                cancel: (reason) => {
                    cancel?.(reason);
                    const error = new Error(`Read request cancelled: ${reason}`);
                    error.name = 'AbortError';
                    reject(error);
                },
            };
            const entries = this.pending.get(cid) || [];
            if (entries.length >= 4) entries.shift().cancel('superseded');
            entries.push(entry);
            this.pending.set(cid, entries);
            onHold?.(() => {
                const remaining = (this.pending.get(cid) || []).filter(item => item !== entry);
                if (remaining.length) this.pending.set(cid, remaining); else this.pending.delete(cid);
                entry.cancel('caller-abort');
            });
        });
    }

    manualRelease(cid, nativeMarkRead, reason = 'manual-click') {
        const target = this.latest.get(cid);
        if (!this.enabled || !cid || !target?.id || this.confirmations.has(cid)) return { released: 0 };
        if (!nativeMarkRead) return { released: this.#release(cid, reason, target.id) };
        const operation = { targetId: target.id, revision: ++this.revision, account: this.account };
        this.confirmations.set(cid, operation);
        this.manualPermits.set(cid, { targetId: target.id, reason });
        this.onChange(cid);
        const deadline = new Promise((_, reject) => {
            operation.timer = setTimeout(() => reject(Error('Read confirmation timed out')), 25000);
            operation.timer?.unref?.();
        });
        const request = Promise.resolve().then(() => nativeMarkRead({ message_id: target.id }));
        const promise = Promise.race([request, deadline]).then(result => {
            if (this.confirmations.get(cid) !== operation) return;
            if (!result) throw Error('Read unavailable');
            const event = result.event;
            if (event?.last_read_message_id) {
                this.observeReadEvent(null, event, cid);
                if (this.confirmations.get(cid) === operation) throw Error('Read boundary not confirmed');
            } else {
                const previous = this.reads.get(JSON.stringify([cid, operation.account]));
                if (!(previous?.unreadEventRevision > operation.revision))
                    this.#apply(cid, operation.account, { id: target.id, at: Math.max(messageTime(target), previous?.at || 0), unread: 0 }, ++this.revision);
            }
        }).catch(error => {
            if (this.confirmations.get(cid) === operation) throw error;
        }).finally(() => this.confirmServerRead(cid, operation));
        return { released: 0, operation: promise };
    }

    confirmServerRead(cid, operation) {
        if (this.confirmations.get(cid) !== operation || !operation) return;
        clearTimeout(operation.timer);
        this.confirmations.delete(cid);
        this.manualPermits.delete(cid);
        this.onChange(cid);
    }

    confirmReply(cid, message, authorize) {
        if (!this.enabled || !cid || !message?.id) return 0;
        if (message.parent_id || message.parentId || !message.created_at || this.account && sender(message) !== this.account) return 0;
        const known = this.latest.get(cid);
        if (known?.createdAt && known.id !== String(message.id) && Date.parse(known.createdAt) >= Date.parse(message.created_at)) return 0;
        this.observeLatest(cid, message);
        if (this.latest.get(cid)?.id !== String(message.id)) return 0;
        if (authorize) { authorize(cid); return 0; }
        this.replyBoundaries.set(cid, { targetId: String(message.id), createdAt: message.created_at || null });
        const released = this.#release(cid, 'confirmed-reply-boundary', String(message.id));
        if (released) this.replyBoundaries.delete(cid);
        return released;
    }

    confirmReaction(cid, boundaryId) {
        if (!this.enabled || this.latest.get(cid)?.id !== boundaryId) return 0;
        return this.#release(cid, 'confirmed-reaction', boundaryId);
    }

    cancelAll(reason = 'cleanup') {
        for (const entries of this.pending.values()) entries.forEach((entry) => entry.cancel(reason));
        this.pending.clear();
        this.manualPermits.clear();
        this.replyBoundaries.clear();
        for (const operation of this.confirmations.values()) clearTimeout(operation.timer);
        this.confirmations.clear();
    }

    #release(cid, reason, targetId) {
        const entries = this.pending.get(cid) || [];
        this.pending.delete(cid);
        if (!targetId) {
            entries.forEach(entry => entry.release(reason));
            return entries.length;
        }
        const matching = entries.find(entry => !entry.requestedId || entry.requestedId === targetId);
        for (const entry of entries) {
            if (entry === matching) entry.release(reason);
            else entry.cancel('stale-read-boundary');
        }
        return matching ? 1 : 0;
    }
}
