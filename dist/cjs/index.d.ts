import { CheckQrRequest, CheckQrRequestOption, CheckQrResponse, CreateQrRequest, CreateQrRequestOption, CreateQrResponse, GetTokenRequest, GetTokenResponse, RefundRequest, RefundRequestOption, RefundResponse } from './types';
export { CheckQrRequest, CheckQrRequestOption, CheckQrResponse, CreateQrRequest, CreateQrRequestOption, CreateQrResponse, GetTokenRequest, GetTokenResponse, RefundRequest, RefundRequestOption, RefundResponse };
/**
 * @Options
 * @Options
 * @Options
 */
export interface InstanceOptions {
    baseUrl: string;
    sourceId: string;
    merchantId: string;
    terminalId: string;
    userId: string;
    password: string;
}
/**
 * @CBPayMerchantApi
 * @CBPayMerchantApi
 * @CBPayMerchantApi
 * @param {InstanceOptions} options
 * @returns {CBPayMerchantClass} A status message string.
 */
export declare function CBPayMerchantApi(options: InstanceOptions): CBPayMerchantClass;
/**
 * @CBPayError
 * Thrown for any failed call to CB. Carries the step that failed,
 * the HTTP status and CB's own response so the cause is visible.
 */
export declare class CBPayError extends Error {
    readonly step: string;
    readonly status?: number;
    readonly returnCode?: string;
    readonly cbMessage?: string;
    readonly responseBody?: unknown;
    constructor(step: string, detail: string, info?: {
        status?: number;
        body?: unknown;
        cause?: unknown;
    });
}
/**
 * @CBPayMerchantClass
 * @CBPayMerchantClass
 * @CBPayMerchantClass
 */
declare class CBPayMerchantClass {
    #private;
    constructor(options: InstanceOptions);
    /**
     * send: JSON request with timeout, HTTP status check and safe JSON parsing.
     */
    private send;
    /**
     * getToken: fetches a fresh replay-prevention token for a single call.
     * Returned (not stored) so concurrent calls never use each other's token.
     * @returns {Promise<string>}
     */
    private getToken;
    /**
     * requestQR
     * @param {CreateQrRequestOption} options
     * @returns {Promise<CreateQrResponse>}
     */
    requestQR(options: CreateQrRequestOption): Promise<CreateQrResponse>;
    /**
     * checkQR
     * @param {CheckQrRequestOption} options
     * @returns {Promise<CheckQrResponse>}
     */
    checkQR(options: CheckQrRequestOption): Promise<CheckQrResponse>;
    /**
     * refund
     * @param {RefundRequestOption} options
     * @returns {Promise<RefundResponse>}
     */
    refund(options: RefundRequestOption): Promise<RefundResponse>;
}
