import type { SmartContractEvent } from '@nilelink/types';
/**
 * Smart contract event listener abstraction
 */
export interface ContractEventListener {
    subscribe(contractAddress: string, eventName: string, callback: (event: SmartContractEvent) => void): Promise<void>;
    unsubscribe(contractAddress: string, eventName: string): Promise<void>;
    getEvents(contractAddress: string, eventName: string, fromBlock?: number, toBlock?: number): Promise<SmartContractEvent[]>;
}
export declare class Web3ContractEventListener implements ContractEventListener {
    subscribe(): Promise<void>;
    unsubscribe(): Promise<void>;
    getEvents(): Promise<SmartContractEvent[]>;
}
export declare class DefaultContractEventListener implements ContractEventListener {
    subscribe(): Promise<void>;
    unsubscribe(): Promise<void>;
    getEvents(): Promise<SmartContractEvent[]>;
}
export declare function createContractEventListener(): ContractEventListener;
//# sourceMappingURL=index.d.ts.map