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
