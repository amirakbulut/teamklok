/**
 * Formats a timestamp string to MM/DD/YYYY format.
 * If no timestamp is provided, uses current date.
 */
export const formatDateTime = (timestamp?: string): string => {
  const date = timestamp ? new Date(timestamp) : new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const year = date.getFullYear()

  return `${month}/${day}/${year}`
}
