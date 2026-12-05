/// <reference lib="webworker" />

import { runRegex } from './regexUtils';
import type { RegexRequest } from './regexUtils';

declare const self: DedicatedWorkerGlobalScope;

self.onmessage = (event: MessageEvent<RegexRequest>) => {
  self.postMessage(runRegex(event.data));
};
