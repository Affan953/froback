// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { api } from "../service/api";
// import { Uas } from "../types/task";

// export const useTasks = (params: any) =>
//   useQuery({
//     queryKey: ["tasks", params],
//     queryFn: async () => {
//       const res = await api.get("/find", { params });
//       return res.data;
//     },
//   });

// export const useCreateTask = () => {
//   const qc = useQueryClient();
//   return useMutation({
//     mutationFn: (data: any) => api.post("/create", data),
//     onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
//   });
// };

// export const useUpdateTask = (id: number) => {
//   const qc = useQueryClient();
//   return useMutation({
//     mutationFn: (data: any) => api.patch(`/update/${id}`, data),
//     onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
//   });
// };

// export const useDeleteTask = () => {
//   const qc = useQueryClient();
//   return useMutation({
//     mutationFn: (id: number) => api.delete(`/delete/${id}`),
//     onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
//   });
// };
