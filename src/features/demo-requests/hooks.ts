import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { PageParams } from "@/lib/types"

import { demoRequestsApi } from "./api"

export function useDemoRequests(params: PageParams) {
  return useQuery({
    queryKey: ["demo-requests", params],
    queryFn: () => demoRequestsApi.getAll(params),
  })
}

export function usePendingDemoRequestCount() {
  return useQuery({
    queryKey: ["demo-requests", "pending-count"],
    queryFn: () => demoRequestsApi.getPendingCount(),
    refetchInterval: 60_000,
  })
}

export function useApproveDemoRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => demoRequestsApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demo-requests"] })
    },
  })
}

export function useRejectDemoRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => demoRequestsApi.reject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demo-requests"] })
    },
  })
}
