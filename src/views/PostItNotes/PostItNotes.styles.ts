import styled from 'styled-components';

export const StyledPostItNotes = styled.div`
  display: flex;
  flex-direction: column;
  gap: 28px;
  margin: 30px 0;

  .post-it-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .post-it-section-title {
    margin: 0;
    color: inherit;
    font-size: 18px;
  }

  .post-it-section-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 18px;
  }

  .post-it-grid {
    display: contents;
  }

  .post-it,
  .add-post-it {
    position: relative;
    aspect-ratio: 1;
    min-width: 0;
  }

  .post-it {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    overflow: hidden;
    padding: 22px 22px 38px;
    border: 1px solid rgba(156, 125, 32, 0.15);
    border-radius: 3px;
    background: #fff59d;
    box-shadow:
      0 8px 18px rgba(0, 0, 0, 0.12),
      inset 0 -2px 10px rgba(176, 143, 23, 0.05);
    color: #4a4321;
    cursor: pointer;
    transform: rotate(-0.25deg);

    &:hover {
      box-shadow:
        0 12px 24px rgba(0, 0, 0, 0.16),
        inset 0 -2px 10px rgba(176, 143, 23, 0.05);
    }

    &:focus-visible {
      outline: 3px solid var(--accent-8);
      outline-offset: 3px;
    }

    h2 {
      max-width: 100%;
      margin: 0;
      color: inherit;
      font-size: 17px;
      line-height: 1.25;
      overflow-wrap: anywhere;
    }

    p {
      margin: 10px 0 0;
      color: inherit;
      font-size: 14px;
      line-height: 1.45;
      opacity: 0.82;
      overflow-wrap: anywhere;
    }

    .pinned-label {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-bottom: 8px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;

      svg {
        width: 12px;
        height: 12px;
      }
    }
  }

  .folded-corner {
    position: absolute;
    right: -1px;
    bottom: -1px;
    width: 38px;
    height: 38px;
    background: linear-gradient(135deg, #fff59d 49%, #d6c75d 50%, #bbae4d 100%);
    clip-path: polygon(100% 0, 0 100%, 100% 100%);
    filter: drop-shadow(-2px -2px 2px rgba(86, 71, 12, 0.12));
  }

  .add-post-it {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px dashed var(--gray-a7);
    border-radius: 3px;
    background: transparent;
    color: var(--gray-11);
    cursor: pointer;

    svg {
      width: 24px;
      height: 24px;
    }

    span {
      font-weight: 700;
    }

    &:hover,
    &:focus-visible {
      border-color: var(--accent-8);
      background: var(--accent-a2);
      color: var(--accent-11);
    }

    &:focus-visible {
      outline: 2px solid var(--accent-8);
      outline-offset: 2px;
    }
  }

  @media (max-width: 900px) {
    .post-it-section-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 600px) {
    gap: 20px;

    .post-it-section-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .post-it {
      padding: 16px 16px 32px;

      h2 {
        font-size: 15px;
      }
    }
  }

  @media (max-width: 380px) {
    .post-it-section-grid {
      grid-template-columns: 1fr;
    }
  }
`;

export const StyledPostItForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 95vh;
  overflow-y: auto;
  padding: 30px;
  border-radius: 6px;
  color: #4a4321;

  .post-it-title-field,
  .post-it-description-field {
    background: transparent;
    border: 0;
    box-shadow: none;
    padding: 0;
  }

  .post-it-title-field input,
  .post-it-description-field textarea {
    background: transparent;
    border: 0;
    box-shadow: none;
    padding: 0;
    color: #4a4321;

    &::placeholder {
      color: #746b43;
      opacity: 1;
    }
  }

  .post-it-title-field input {
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.75px;
    line-height: 1.3;
  }

  .post-it-description-field textarea {
    padding: 0 10px;
  }

  .post-it-description-field {
    min-height: calc(100vh - 430px);
    flex-shrink: 0;
  }

  .post-it-title-field:focus-within,
  .post-it-description-field:focus-within {
    outline: 2px solid #4a4321;
    outline-offset: 3px;
  }

  label {
    margin-top: 4px;
    font-weight: 700;
    font-size: 14px;
  }

  .post-it-color {
    width: 56px;
    height: 40px;
    padding: 3px;
    border: 1px solid var(--gray-a7);
    border-radius: 6px;
    background: var(--color-panel-solid);
    cursor: pointer;
  }

  .pinned-check {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-left: 0;
    width: fit-content;
    cursor: pointer;

    input {
      width: 18px;
      height: 18px;
      accent-color: var(--accent-9);
    }

    svg {
      width: 16px;
      height: 16px;
    }
  }

  .post-it-form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 12px;

    button[data-delete-post-it='true'] {
      margin-right: auto;
    }

    .post-it-form-cancel {
      color: #4a4321 !important;
      box-shadow: inset 0 0 0 1px #4a4321 !important;

      &:hover,
      &:focus-visible {
        background: rgba(74, 67, 33, 0.08) !important;
      }
    }
  }

  .post-it-color-options {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .post-it-color-option {
    width: 32px;
    height: 32px;
    padding: 0;
    border: 2px solid transparent;
    border-radius: 50%;
    box-shadow: 0 0 0 1px #4a4321;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      transform: scale(1.08);
    }

    &:focus-visible {
      outline: 2px solid var(--accent-8);
      outline-offset: 3px;
    }

    &[aria-checked='true'] {
      border-color: #4a4321;
      box-shadow:
        0 0 0 2px white,
        0 0 0 4px #4a4321;
    }
  }
`;
