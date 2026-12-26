/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "../../API/baseApi";

const quizProgressApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getLeaderboardOfAQuizForAdmin: builder.query({
            query: (quizId) => ({
                url: `/quiz-progress/${quizId}/leaderboard/admin`,
                method: "GET",
                credentials: "include",
            }),
            providesTags: ["quiz"],
        }),

        saveLeaderboardDraft: builder.mutation<any, any>({
            query: ({ quizId, data }) => ({
                url: `/quiz-progress/${quizId}/leaderboard/save-draft`,
                method: "PATCH",
                body: data,
                credentials: "include",
            }),
            invalidatesTags: ["quiz"],
        }),

        publishLeaderboard: builder.mutation<any, any>({
            query: ({ quizId, data }) => ({
                url: `/quiz-progress/${quizId}/leaderboard/publish`,
                method: "PATCH",
                body: data,
                credentials: "include",
            }),
            invalidatesTags: ["quiz"],
        }),

        removeWinnerFromLeaderboard: builder.mutation<
            any,
            { quizId: string; userId: string }
        >({
            query: ({ quizId, userId }) => ({
                url: `/quiz-progress/${quizId}/leaderboard/winner/remove/${userId}`,
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: ["quiz"],
        }),

        approvePaymentTransaction: builder.mutation<
            any,
            any
        >({
            query: ({ progressId, data }) => ({
                url: `/quiz-progress/${progressId}/approve-payment-transaction`,
                method: "PATCH",
                body: data,
                credentials: "include",
            }),
            invalidatesTags: ["quiz"],
        }),
    }),
});

export const {
    useGetLeaderboardOfAQuizForAdminQuery,
    useSaveLeaderboardDraftMutation,
    usePublishLeaderboardMutation,
    useRemoveWinnerFromLeaderboardMutation,
    useApprovePaymentTransactionMutation,
} = quizProgressApi;
