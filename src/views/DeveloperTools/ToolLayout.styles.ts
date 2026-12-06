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

  select {
    width: 100%;
    min-height: 40px;
    padding: 8px;
    border: 1px solid var(--gray-7);
    border-radius: 6px;
    background: var(--color-panel-solid);
    color: var(--gray-12);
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
    position: absolute;
    top: 8px;
    right: 8px;
    display: flex;
    gap: 6px;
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

  .tool-error {
    color: var(--red-11);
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
