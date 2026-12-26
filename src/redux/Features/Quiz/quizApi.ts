/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "../../API/baseApi";

const quizApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllQuizzesForAdmin: builder.query({
      query: ({
        keyword,
        name,
        limit,
        page,
        skip,
        type,
        status,
      }: {
        keyword?: string;
        name?: string;
        limit?: number;
        page?: number;
        skip?: number;
        status?: string;
        type?: string;
      } = {}) => {
        const params = new URLSearchParams();

        // Handle keyword - skip if "All"
        if (keyword && keyword !== "All") {
          params.append("keyword", keyword);
        }

        // Handle name - skip if "All"
        if (name && name !== "All") {
          params.append("name", name);
        }

        // Handle limit
        if (typeof limit === "number") params.append("limit", limit.toString());

        // Handle page
        if (typeof page === "number") params.append("page", page.toString());

        // Handle skip
        if (typeof skip === "number") params.append("skip", skip.toString());

        // Handle type - skip if "All" or empty
        if (type && type !== "All") {
          params.append("type", type);
        }
        if (status && status !== "All") {
          params.append("status", status);
        }

        return {
          url: `/quiz/admin?${params.toString()}`,
          method: "GET",
          credentials: "include",
        };
      },
      providesTags: ["quiz"],
    }),

    getSingleQuizById: builder.query({
      query: (id) => ({
        url: `/quiz/${id}`,
        method: "GET",
        credentials: "include",
      }),
      providesTags: ["quiz"],
    }),

    getLevelsByQuizId: builder.query({
      query: (id) => ({
        url: `/quiz/levels/${id}`,
        method: "GET",
        credentials: "include",
      }),
      providesTags: ["quiz"],
    }),

    getQuizQuestionsByLevelNo: builder.query({
      query: ({ quizId, levelNo }) => ({
        url: `/quiz/admin/${quizId}/level/${levelNo}`,
        method: "GET",
        credentials: "include",
      }),
      providesTags: ["quiz"],
    }),

    startQuiz: builder.mutation<any, any>({
      query: (quizId) => ({
        url: `/quiz/start/${quizId}`,
        method: "POST",
        credentials: "include",
      }),
      invalidatesTags: ["quiz"],
    }),

    submitLevelAnswers: builder.mutation<any, any>({
      query: ({ data, quizId, levelNo }) => ({
        url: `/quiz/submit/${quizId}/level/${levelNo}`,
        method: "POST",
        body: data,
        credentials: "include",
      }),
      invalidatesTags: ["quiz"],
    }),

    addQuiz: builder.mutation<any, any>({
      query: (data) => ({
        url: `/quiz/add`,
        method: "POST",
        body: data,
        credentials: "include",
      }),
      invalidatesTags: ["quiz"],
    }),

    updateQuiz: builder.mutation<any, any>({
      query: ({ id, data }) => ({
        url: `/quiz/update/${id}`,
        method: "PATCH",
        body: data,
        credentials: "include",
      }),
      invalidatesTags: ["quiz"],
    }),

    deleteQuiz: builder.mutation<any, string>({
      query: (id) => ({
        url: `/quiz/delete/${id}`,
        method: "DELETE",
        credentials: "include",
      }),
      invalidatesTags: ["quiz"],
    }),

    addLevel: builder.mutation<any, any>({
      query: ({quizId, data}) => ({
        url: `/quiz/level/add/${quizId}`,
        method: "POST",
        body: data,
        credentials: "include",
      }),
      invalidatesTags: ["quiz"],
    }),

     updateLevel: builder.mutation<any, any>({
      query: ({ quizId, levelNo, data }) => ({
        url: `/quiz/level/update/${quizId}/${levelNo}`,
        method: "PATCH",
        body: data,
        credentials: "include",
      }),
      invalidatesTags: ["quiz"],
    }),
  }),
});

export const {
  useGetAllQuizzesForAdminQuery,
  useGetSingleQuizByIdQuery,
  useGetLevelsByQuizIdQuery,
  useGetQuizQuestionsByLevelNoQuery,
  useStartQuizMutation,
  useSubmitLevelAnswersMutation,
  useAddQuizMutation,
  useUpdateQuizMutation,
  useDeleteQuizMutation,
  useAddLevelMutation,
  useUpdateLevelMutation
} = quizApi;
