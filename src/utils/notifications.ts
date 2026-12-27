import { toast } from 'react-toastify/unstyled';

export const notifyError = (message: string) => {
  toast(message, { type: 'error' });
};

export const copyWithNotification = async (value: string) => {
  try {
    await navigator.clipboard.writeText(value);
    toast('Copied to clipboard!', { type: 'success' });
  } catch (error) {
    console.error('Could not copy text: ', error);
    notifyError('Could not copy to clipboard.');
  }
};
