import styled from 'styled-components';

export const DiffColumns = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 20px;

  label {
    display: block;
    padding: 0 0 8px;
    font-weight: bold;
  }

  h3 {
    font-size: 18px;
  }

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

export const DiffOutput = styled.pre<{ $side: 'original' | 'modified' }>`
  margin: 0;
  min-height: 100px;
  padding: 12px;
  border: 1px solid var(--gray-7);
  border-radius: 6px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 14px;

  mark {
    color: inherit;
    background: ${props =>
      props.$side === 'original' ? 'var(--red-6)' : 'var(--green-6)'};
  }
`;
