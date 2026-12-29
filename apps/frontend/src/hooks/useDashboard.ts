import { useQuery } from '@tanstack/react-query'
import { fetchDashboardCounts } from '../services/admin'

export const useDashboardCounts = () =>
  useQuery({ queryKey: ['admin', 'dashboard'], queryFn: fetchDashboardCounts, staleTime: 0 })
