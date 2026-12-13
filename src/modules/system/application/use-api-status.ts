import { useQuery } from '@tanstack/react-query'
import { checkHealth } from '../infrastructure/health-api'

export function useApiStatus() {
  return useQuery({ queryKey: ['system', 'health'], queryFn: checkHealth })
}
