"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CBPayError = void 0;
exports.CBPayMerchantApi = CBPayMerchantApi;
/**
 * @CBPayMerchantApi
 * @CBPayMerchantApi
 * @CBPayMerchantApi
 * @param {InstanceOptions} options
 * @returns {CBPayMerchantClass} A status message string.
 */
function CBPayMerchantApi(options) {
    return new CBPayMerchantClass({
        baseUrl: options.baseUrl,
        sourceId: options.sourceId,
        merchantId: options.merchantId,
        terminalId: options.terminalId,
        userId: options.userId,
        password: options.password,
    });
}
/**
 * @CBPayError
 * Thrown for any failed call to CB. Carries the step that failed,
 * the HTTP status and CB's own response so the cause is visible.
 */
class CBPayError extends Error {
    step;
    status;
    returnCode;
    cbMessage;
    responseBody;
    constructor(step, detail, info = {}) {
        const body = info.body;
        const returnCode = body && typeof body === 'object' ? body.returnCode : undefined;
        const cbMessage = body && typeof body === 'object' ? (body.message ?? body.error) : undefined;
        const parts = [`[CB ${step}] ${detail}`];
        if (info.status !== undefined)
            parts.push(`HTTP ${info.status}`);
        if (returnCode !== undefined && returnCode !== null)
            parts.push(`returnCode=${returnCode}`);
        if (cbMessage)
            parts.push(`message="${cbMessage}"`);
        else if (typeof body === 'string' && body)
            parts.push(`body="${body.slice(0, 300)}"`);
        super(parts.join(' | '), info.cause !== undefined ? { cause: info.cause } : undefined);
        this.name = 'CBPayError';
        this.step = step;
        this.status = info.status;
        this.returnCode = returnCode ?? undefined;
        this.cbMessage = cbMessage;
        this.responseBody = body;
    }
}
exports.CBPayError = CBPayError;
const REQUEST_TIMEOUT_MS = 15_000;
/**
 * @CBPayMerchantClass
 * @CBPayMerchantClass
 * @CBPayMerchantClass
 */
class CBPayMerchantClass {
    #baseUrl;
    #sourceId;
    #merchantId;
    #terminalId;
    #userId;
    #password;
    constructor(options) {
        this.#baseUrl = options.baseUrl;
        this.#sourceId = options.sourceId;
        this.#merchantId = options.merchantId;
        this.#terminalId = options.terminalId;
        this.#userId = options.userId;
        this.#password = options.password;
    }
    /**
     * send: JSON request with timeout, HTTP status check and safe JSON parsing.
     */
    async send(step, method, path, payload) {
        let response;
        try {
            response = await fetch(`${this.#baseUrl}${path}`, {
                method,
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            });
        }
        catch (error) {
            const reason = error?.name === 'TimeoutError' ? `timed out after ${REQUEST_TIMEOUT_MS}ms` : `network error: ${error?.message ?? error}`;
            throw new CBPayError(step, reason, { cause: error });
        }
        const text = await response.text();
        let parsed = text;
        try {
            parsed = text ? JSON.parse(text) : undefined;
        }
        catch {
            // keep raw text for the error message
        }
        if (!response.ok) {
            throw new CBPayError(step, 'request failed', { status: response.status, body: parsed });
        }
        if (parsed === undefined || typeof parsed !== 'object') {
            throw new CBPayError(step, 'response is not JSON', { status: response.status, body: parsed });
        }
        return parsed;
    }
    /**
     * getToken: fetches a fresh replay-prevention token for a single call.
     * Returned (not stored) so concurrent calls never use each other's token.
     * @returns {Promise<string>}
     */
    async getToken() {
        const payload = {
            userId: this.#userId,
            password: this.#password,
        };
        const response = await this.send('getToken', 'POST', '/auth/token', payload);
        if (!response?.token) {
            throw new CBPayError('getToken', 'no token in response (check userId/password or CB account status)', { body: response });
        }
        return response.token;
    }
    /**
     * requestQR
     * @param {CreateQrRequestOption} options
     * @returns {Promise<CreateQrResponse>}
     */
    async requestQR(options) {
        const token = await this.getToken(); // Replay Prevention Token
        const payload = {
            transCurrency: options.transCurrency,
            transAmount: options.transAmount,
            purposeOfTransaction: options.purposeOfTransaction,
            referenceNo: options.referenceNo,
            token,
            sourceId: this.#sourceId,
            merchantId: this.#merchantId,
            terminalId: this.#terminalId,
        };
        return this.send('requestQR', 'POST', '/dynamicqr', payload);
    }
    /**
     * checkQR
     * @param {CheckQrRequestOption} options
     * @returns {Promise<CheckQrResponse>}
     */
    async checkQR(options) {
        const token = await this.getToken(); // Replay Prevention Token
        const payload = {
            token,
            sourceId: this.#sourceId
        };
        return this.send('checkQR', 'PATCH', `/dynamicqr/${options.qrReferenceNo}/status`, payload);
    }
    /**
     * refund
     * @param {RefundRequestOption} options
     * @returns {Promise<RefundResponse>}
     */
    async refund(options) {
        const token = await this.getToken(); // Replay Prevention Token
        const payload = {
            token,
            sourceId: this.#sourceId,
            transactionId: options.transactionId,
            refundCurrency: options.refundCurrency,
            refundAmount: options.refundAmount,
            isPartialRedund: options.isPartialRedund,
        };
        return this.send('refund', 'POST', '/payment/refund', payload);
    }
}
