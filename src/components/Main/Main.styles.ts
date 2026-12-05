import styled from 'styled-components';
import { headerHeight } from '@/utils/utils';

export const StyledMain = styled.main`
  display: flex;
  height: calc(100vh - ${headerHeight}px);

  aside {
    width: 275px;
    background-color: ${props => (props.theme === 'dark' ? '#333' : '#fff')};
    border-right: 1px solid
      ${props => (props.theme === 'dark' ? '#000' : '#c0c0c0')};
    padding: 45px 30px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex-shrink: 0;
    gap: 30px;
    overflow-y: auto;
  }

  nav {
    font-size: 16px;
    font-weight: bold;
    ul {
      padding: 0;
      margin: 0;
      list-style: none;
      li {
        a {
          display: flex;
          align-items: center;
          gap: 8px;
          color: ${props => (props.theme === 'dark' ? '#fff' : '#195f72')};
          padding: 5px 10px;
          transition: all 0.3s ease;
          /*&:before {
            content: '//';
            color: ${props =>
            props.theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : '#195f72'};
            opacity: 0.5;
            margin: 0 10px 0 0;
          }*/
          &:hover {
            background: ${props =>
              props.theme === 'dark'
                ? 'rgba(255, 255, 255, 0.1)'
                : 'linear-gradient(90deg, #eee, #f5f5f5)'};
          }
          &.active {
            background: linear-gradient(90deg, #9cebed, #c7ffbc);
            color: #13320c;
            &:before {
              color: #195f72;
            }
          }
        }
      }
    }
  }

  .mainContent {
    background-color: ${props => (props.theme === 'dark' ? '#222' : '#f4f4f4')};
    width: calc(100% - 275px);
    overflow: auto;

    .contentWrapper {
      min-height: calc(100vh - ${headerHeight - 1}px);
      padding: 45px 50px;
    }
  }

  @media (max-width: 700px) {
    flex-direction: column;

    aside {
      width: 100%;
      max-height: 220px;
      padding: 16px;
    }

    .mainContent {
      width: 100%;

      .contentWrapper {
        padding: 24px 16px;
      }
    }
  }
`;
