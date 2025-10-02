import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { recordsApi } from '@/api/records'
import type { UpdateRecord } from '@/types/database'

// Query keys
export const recordsKeys = {
  all: ['records'] as const,
  lists: () => [...recordsKeys.all, 'list'] as const,
  detail: (id: string) => [...recordsKeys.all, 'detail', id] as const,
}

// Get all records
export const useRecords = () => {
  return useQuery({
    queryKey: recordsKeys.lists(),
    queryFn: recordsApi.getRecords,
  })
}

// Get single record
export const useRecord = (id: string) => {
  return useQuery({
    queryKey: recordsKeys.detail(id),
    queryFn: () => recordsApi.getRecord(id),
    enabled: !!id,
  })
}

// Prefetch single record (for optimistic navigation)
export const usePrefetchRecord = () => {
  const queryClient = useQueryClient()
  
  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: recordsKeys.detail(id),
      queryFn: () => recordsApi.getRecord(id),
    })
  }
}

// Create record
export const useCreateRecord = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: recordsApi.createRecord,
    onSuccess: () => {
      // Invalidate and refetch records list
      queryClient.invalidateQueries({ queryKey: recordsKeys.lists() })
    },
  })
}

// Update record
export const useUpdateRecord = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateRecord }) =>
      recordsApi.updateRecord(id, updates),
    onSuccess: (data) => {
      // Update the records list cache
      queryClient.invalidateQueries({ queryKey: recordsKeys.lists() })
      // Update the single record cache
      queryClient.setQueryData(recordsKeys.detail(data.id), data)
    },
  })
}

// Delete record
export const useDeleteRecord = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: recordsApi.deleteRecord,
    onSuccess: () => {
      // Invalidate and refetch records list
      queryClient.invalidateQueries({ queryKey: recordsKeys.lists() })
    },
  })
}

// Reorder records (for drag and drop)
export const useReorderRecords = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ movedRecordId, newPosition }: { movedRecordId: string; newPosition: number }) =>
      recordsApi.reorderRecords(movedRecordId, newPosition),
    onSuccess: () => {
      // Invalidate and refetch records list to show new order
      queryClient.invalidateQueries({ queryKey: recordsKeys.lists() })
    },
  })
}

