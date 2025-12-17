import type { SmartContractEvent } from '@nilelink/types';
import { config } from '@nilelink/config';

/**
 * Smart contract event listener abstraction
 */
export interface ContractEventListener {
  subscribe(
    contractAddress: string,
    eventName: string,
    callback: (event: SmartContractEvent) => void
  ): Promise<void>;
  unsubscribe(contractAddress: string, eventName: string): Promise<void>;
  getEvents(
    contractAddress: string,
    eventName: string,
    fromBlock?: number,
    toBlock?: number
  ): Promise<SmartContractEvent[]>;
}

export class Web3ContractEventListener implements ContractEventListener {
  async subscribe(): Promise<void> {
    if (!config.web3.enabled) {
      throw new Error('Web3 is not enabled');
    }
    throw new Error('Contract event subscription not yet implemented');
  }

  async unsubscribe(): Promise<void> {
    if (!config.web3.enabled) {
      throw new Error('Web3 is not enabled');
    }
    throw new Error('Contract event unsubscription not yet implemented');
  }

  async getEvents(): Promise<SmartContractEvent[]> {
    if (!config.web3.enabled) {
      throw new Error('Web3 is not enabled');
    }
    throw new Error('Get contract events not yet implemented');
  }
}

export class DefaultContractEventListener implements ContractEventListener {
  async subscribe(): Promise<void> {
    throw new Error('Web3 is not enabled');
  }

  async unsubscribe(): Promise<void> {
    throw new Error('Web3 is not enabled');
  }

  async getEvents(): Promise<SmartContractEvent[]> {
    throw new Error('Web3 is not enabled');
  }
}

export function createContractEventListener(): ContractEventListener {
  return config.web3.enabled
    ? new Web3ContractEventListener()
    : new DefaultContractEventListener();
}

