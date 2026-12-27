import styled from 'styled-components';

export const ToolContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;

  label {
    display: block;
    font-weight: bold;
    padding: 0 0 6px;
  }

  .tool-text-input,
  #encoding-input,
  #regex-pattern,
  #regex-flags,
  #regex-text,
  #timestamp-seconds,
  #timestamp-date,
  #timestamp-zone,
  .timestamp-calendar-field input,
  #uuid-count,
  #hash-input,
  #hash-expected,
  #color-input,
  #text-input {
    min-height: 40px;
  }

  select {
    width: 100%;
    min-height: 40px;
    padding: 8px;
    border: 1px solid var(--gray-7);
    border-radius: 6px;
    background: var(--color-panel-solid);
    color: var(--gray-12);
  }

  .timestamp-date-fields {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .timestamp-date-fields > .timestamp-iso-field {
    flex: 1 1 250px;
    min-width: 0;
  }

  .timestamp-date-fields > .timestamp-calendar-field {
    flex: 0 1 170px;
    min-width: 0;
  }

  body .dark-theme & .timestamp-calendar-field input {
    color-scheme: dark;
  }

  .color-results {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .color-results > .color-result-capsule {
    align-items: center;
    gap: 6px;
    max-width: 100%;
    min-height: 40px;
    height: auto;
    padding: 8px 12px;
    border: 1px solid var(--gray-7);
    border-radius: 999px;
    background: var(--gray-a3);
    color: inherit;
    font-size: inherit;
    font-weight: normal;
    line-height: 1.4;
    white-space: normal;
    text-align: left;
    overflow-wrap: anywhere;
  }

  .color-result-capsule strong,
  .color-result-capsule svg {
    flex-shrink: 0;
  }

  .color-result-capsule code {
    min-width: 0;
  }

  .color-results > .color-result-capsule:hover {
    background: var(--gray-a4);
  }

  .color-contrast {
    padding: 16px 0;
  }

  .color-contrast p:last-child {
    margin-bottom: 0;
  }

  .tool-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .tool-actions-half > button {
    flex: 1;
    min-height: 40px;
  }

  .tool-actions-full > button {
    flex: 0 0 100%;
    min-height: 40px;
  }

  .json-tool-input textarea {
    font-family: 'JetBrains Mono', monospace !important;
  }

  .json-result-wrapper {
    position: relative;
  }

  .json-result-controls {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    justify-content: flex-end;
    gap: 6px;
    padding: 8px 8px 0;
    margin-bottom: -48px;
  }

  .json-result-controls > button {
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid #488450;
    background: #c7ffbc;
    color: #13320c;
    font-size: 22px;
    font-weight: bold;
  }

  .json-result-controls > button:hover {
    background: #a9ee9d;
  }

  .json-result-controls > .json-result-copy {
    flex-direction: column;
    gap: 1px;
    font-size: 10px;
    line-height: 12px;
  }

  .json-result {
    overflow-wrap: anywhere;
    white-space: pre-wrap;
    margin: 0;
    padding: 60px 12px 12px;
    border: 1px solid var(--gray-6);
    border-radius: 6px;
    background: var(--color-panel-solid);
    color: var(--gray-12);
  }

  .json-key {
    color: #006996;
  }

  .json-string {
    color: #238636;
  }

  .json-number {
    color: #b45309;
  }

  .json-literal {
    color: #7c3aed;
  }

  body .dark-theme & .json-result {
    border-color: #555;
    background: #252525;
    color: #f4f4f4;
  }

  body .dark-theme & .json-key {
    color: #9cebed;
  }

  body .dark-theme & .json-string {
    color: #c7ffbc;
  }

  body .dark-theme & .json-number {
    color: #ffb703;
  }

  body .dark-theme & .json-literal {
    color: #d4a5ff;
  }

  pre {
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  mark {
    background: var(--yellow-6);
    color: var(--gray-12);
  }

  mark.regex-group {
    background: var(--orange-7);
    text-decoration: underline;
  }
`;
