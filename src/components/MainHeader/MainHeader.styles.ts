import styled from 'styled-components';
import { headerHeight } from '@/utils/utils';

export const StyledMainHeader = styled.header`
  height: ${headerHeight}px;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  background: ${props =>
    props.theme === 'dark'
      ? '#151515'
      : 'linear-gradient(to right, #2d323a, #006996)'};
  color: #fff;

  .header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  select {
    height: 32px;
  }

  .account-button {
    width: 32px;
    height: 32px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 1px solid #fff;
    border-radius: 4px;
    background: transparent;
    color: #fff;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      background: rgba(255, 255, 255, 0.14);
      outline: 2px solid rgba(255, 255, 255, 0.7);
      outline-offset: 2px;
    }

    svg {
      width: 16px;
      height: 16px;
    }
  }

  .account-name {
    max-width: 180px;
    overflow: hidden;
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-width: 480px) {
    padding-inline: 12px;

    .header-actions {
      gap: 6px;
    }

    select {
      max-width: 116px;
    }
  }
`;
