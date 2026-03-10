import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TaskStatus, UserRole } from "../backend.d";
import type { Task } from "../backend.d";
import { useActor } from "./useActor";

export type { Task };
export { TaskStatus, UserRole };

export function useCallerRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["callerRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyTasks() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myTasks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyTasks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyTotalPoints() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myTotalPoints"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getMyTotalPoints();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllTasks() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allTasks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTasks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (description: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.addTask(description);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myTasks"] });
      qc.invalidateQueries({ queryKey: ["myTotalPoints"] });
      qc.invalidateQueries({ queryKey: ["allTasks"] });
    },
  });
}

export function useUpdateTaskPoints() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      points,
      review,
      status,
    }: {
      id: bigint;
      points: bigint;
      review: string;
      status: TaskStatus;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateTaskPoints(id, points, review, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allTasks"] });
      qc.invalidateQueries({ queryKey: ["myTasks"] });
      qc.invalidateQueries({ queryKey: ["myTotalPoints"] });
    },
  });
}

export function useDeleteTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteTask(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allTasks"] });
      qc.invalidateQueries({ queryKey: ["myTasks"] });
    },
  });
}

export function useAssignRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ user, role }: { user: Principal; role: UserRole }) => {
      if (!actor) throw new Error("Not connected");
      return actor.assignCallerUserRole(user, role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["callerRole"] });
    },
  });
}
