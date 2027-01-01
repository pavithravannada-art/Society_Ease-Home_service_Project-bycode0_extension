export function errorMessage(error) {
  return error.response?.data?.error?.message || error.message || 'Something went wrong.';
}
