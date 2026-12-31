import styled from 'styled-components';

export const StyledAuthDialog = styled.div`
  position: relative;

  .close-button {
    position: absolute;
    top: -8px;
    right: -8px;
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      background: var(--gray-a3);
    }

    svg {
      width: 20px;
      height: 20px;
    }
  }

  .auth-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 1px minmax(0, 1fr);
    gap: 28px;
    margin-top: 24px;
  }

  .vertical-divider {
    background: var(--gray-a6);
  }

  .auth-form {
    display: flex;
    flex-direction: column;
    gap: 8px;

    h2 {
      margin: 0 0 6px;
      font-size: 20px;
    }

    label {
      margin-top: 4px;
      font-weight: 700;
      font-size: 14px;
    }

    input {
      width: 100%;
      min-height: 42px;
      padding: 9px 12px;
      border: 1px solid var(--gray-a7);
      border-radius: 6px;
      background: var(--color-panel);
      color: inherit;
      font: inherit;

      &:focus {
        outline: 2px solid var(--accent-8);
        outline-offset: 1px;
      }
    }

    .field-error {
      min-height: 16px;
      color: var(--red-11);
      font-size: 12px;
    }

    button[type='submit'] {
      width: 100%;
      margin-top: 10px;
      text-transform: none;
    }
  }

  @media (max-width: 640px) {
    .auth-grid {
      grid-template-columns: 1fr;
      gap: 24px;
    }

    .vertical-divider {
      width: 100%;
      height: 1px;
    }
  }
`;
