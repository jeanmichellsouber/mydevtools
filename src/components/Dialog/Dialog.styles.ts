import styled from 'styled-components';

export const StyledDialog = styled.div<{
  theme: 'light' | 'dark';
  variant: 'default' | 'plain';
}>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: ${props =>
    props.theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.8)'};
  display: flex;
  align-items: center;
  justify-content: center;
  .content {
    width: 873px;
    max-width: calc(100% - 40px);
    max-height: ${props =>
      props.variant === 'plain' ? '95vh' : 'calc(100vh - 40px)'};
    background: ${props =>
      props.variant === 'plain'
        ? 'transparent'
        : props.theme === 'light'
          ? 'white'
          : '#1e1e1e'};
    border-radius: ${props => (props.variant === 'plain' ? '0' : '8px')};
    padding: ${props => (props.variant === 'plain' ? '0' : '30px')};
    box-shadow: ${props =>
      props.variant === 'plain' ? 'none' : '0 10px 20px rgba(0, 0, 0, 0.05)'};
  }
`;
