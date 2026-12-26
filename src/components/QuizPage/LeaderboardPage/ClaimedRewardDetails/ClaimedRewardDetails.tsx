/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import toast from "react-hot-toast";
import Modal from "../../../Reusable/Modal/Modal";
import Button from "../../../Reusable/Button/Button";
import {
  Coins,
  CreditCard,
  User,
  Mail,
  Phone,
  Landmark,
  Hash,
  Building2,
  Wallet,
  CheckCircle2,
} from "lucide-react";
import { useApprovePaymentTransactionMutation } from "../../../../redux/Features/Quiz/quizProgressApi";

type TPaymentDetails = {
  method?: string;
  accountName?: string;
  accountNumber?: string;
  branchName?: string;
  routingNumber?: string;
  mobileNumber?: string;
};

type TPaymentInfo = {
  currency?: string;
  prizeAmount?: number | string;
  rewardClaimMethod?: "coins" | "payment" | string;
  paymentDetails?: TPaymentDetails | null;
  coinAmountWon?: number;
  rewardClaimedAt?: string;
  paymentStatus?: "pending" | "processing" | "completed";
  winnerName?: string;
  winnerEmail?: string;
  winnerPhone?: string;
  winnerAvatar?: string;
};

type TClaimedRewardDetailsProps = {
  progressId: string;
  paymentInfo: TPaymentInfo;
  isOpen: boolean;
  onClose: () => void;
};

const ClaimedRewardDetails = ({
  progressId,
  paymentInfo,
  isOpen,
  onClose,
}: TClaimedRewardDetailsProps) => {
  const [approvePaymentTransaction] = useApprovePaymentTransactionMutation();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const {
    currency = "৳",
    prizeAmount = 0,
    rewardClaimMethod,
    paymentDetails,
    paymentStatus,
    winnerName,
    winnerEmail,
    winnerPhone,
    winnerAvatar,
  } = paymentInfo || {};

  const isCoin = rewardClaimMethod === "coins";
  const isPayment = rewardClaimMethod === "payment";

  const detailRows: { icon: any; label: string; value?: string }[] = [
    { icon: Wallet, label: "Method", value: paymentDetails?.method },
    { icon: User, label: "Account Name", value: paymentDetails?.accountName },
    {
      icon: Hash,
      label: "Account Number",
      value: paymentDetails?.accountNumber,
    },
    { icon: Building2, label: "Branch", value: paymentDetails?.branchName },
    {
      icon: Landmark,
      label: "Routing Number",
      value: paymentDetails?.routingNumber,
    },
    {
      icon: Phone,
      label: "Mobile Number",
      value: paymentDetails?.mobileNumber,
    },
  ].filter((r) => r.value && String(r.value).trim() !== "");

  const handleApprovePaymentTransaction = async (
    actionKey: string,
    paymentStatus: "pending" | "processing" | "completed",
  ) => {
    try {
      setLoadingAction(actionKey);

      const payload = {
        rewardClaimMethod: isCoin ? "coins" : rewardClaimMethod,
        paymentStatus,
      };

      await approvePaymentTransaction({
        progressId,
        data: payload,
      }).unwrap();

      toast.success(
        isCoin
          ? "Coins credited to winner's wallet"
          : paymentStatus === "processing"
            ? "Marked as processing"
            : "Payment marked as completed",
      );

      onClose();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update payment status");
      console.error(error);
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <Modal
      isModalOpen={isOpen}
      setIsModalOpen={(val) => {
        if (!val && !loadingAction) onClose();
      }}
      heading="Reward Claim Details"
      width="w-[90%] sm:w-[50%] lg:w-[40%] xl:w-[30%]"
    >
      <div className="font-Inter space-y-5 mt-2">
        {/* Prize Summary */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-10 to-primary-10/90 text-white p-5">
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/20" />
          <div className="absolute -right-2 -bottom-8 w-28 h-28 rounded-full bg-white/10" />

          <div className="relative">
            {/* Top Row: Label + Payment Status Badge */}
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs uppercase tracking-wider text-neutral-100 font-medium">
                {isCoin ? "Coin Amount" : "Prize Amount"}
              </p>

              {/* Payment Status Badge */}
              {paymentStatus && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white shadow-sm border ${
                    paymentStatus === "completed"
                      ? "border-green-500/30 text-green-600"
                      : paymentStatus === "processing"
                        ? "border-amber-400/40 text-amber-600"
                        : "border-neutral-200 text-neutral-10"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      paymentStatus === "completed"
                        ? "bg-green-500"
                        : paymentStatus === "processing"
                          ? "bg-amber-500"
                          : "bg-neutral-400"
                    }`}
                  />
                  <span className="capitalize">{paymentStatus}</span>
                </span>
              )}
            </div>

            {isCoin ? (
              <p className="text-3xl font-bold mt-1">
                {paymentInfo?.coinAmountWon}
              </p>
            ) : (
              <p className="text-3xl font-bold mt-1">
                {currency}
                {Number(prizeAmount || 0).toLocaleString()}
              </p>
            )}

            <div className="flex items-center gap-2 mt-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-medium">
                {isCoin ? (
                  <>
                    <Coins size={12} />
                    Coin Reward
                  </>
                ) : isPayment ? (
                  <>
                    <CreditCard size={12} />
                    Payment Reward
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={12} />
                    {rewardClaimMethod || "Reward"}
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Winner Info */}
        {(winnerName || winnerEmail || winnerPhone) && (
          <div className="rounded-xl border border-neutral-100 p-4 bg-white">
            <div className="flex items-center gap-3">
              {winnerAvatar ? (
                <img
                  src={winnerAvatar}
                  alt={winnerName || "Winner"}
                  className="w-11 h-11 rounded-full object-cover border border-neutral-200"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-primary-10/10 text-primary-10 flex items-center justify-center">
                  <User size={18} />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-neutral-900 truncate">
                  {winnerName || "Unknown Winner"}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 text-xs text-neutral-500 mt-0.5">
                  {winnerEmail && (
                    <span className="inline-flex items-center gap-1">
                      <Mail size={11} />
                      {winnerEmail}
                    </span>
                  )}
                  {winnerPhone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone size={11} />
                      {winnerPhone}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Details */}
        {isPayment && detailRows.length > 0 && (
          <div className="rounded-xl border border-neutral-100 overflow-hidden">
            <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-100">
              <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">
                Payment Information
              </p>
            </div>
            <div className="divide-y divide-neutral-50">
              {detailRows.map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between px-4 py-2.5"
                >
                  <span className="inline-flex items-center gap-2 text-xs text-neutral-500">
                    <Icon size={13} />
                    {label}
                  </span>
                  <span className="text-sm font-medium text-neutral-900 text-right break-all">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Coin note */}
        {isCoin && (
          <div className="rounded-xl border border-amber-100 bg-amber-50/50 px-4 py-3 flex items-start gap-2.5">
            <Coins size={16} className="text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-800">
                Coin Reward Approval
              </p>
              <p className="text-xs text-amber-700/80 mt-0.5">
                Approving will credit the coins to the winner's wallet
                immediately.
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-2.5 justify-end pt-1">
          {/* COIN → Approve + Later */}
          {isCoin && (
            <>
              <Button
                label="Close"
                type="button"
                variant="secondary"
                onClick={onClose}
                isDisabled={!!loadingAction}
                className="w-full sm:w-fit"
              />
              <Button
                label="Approve Transaction"
                type="button"
                variant="primary"
                onClick={() =>
                  handleApprovePaymentTransaction("approve", "completed")
                }
                isLoading={loadingAction === "approve"}
                isDisabled={paymentStatus === "completed"}
                className="w-full sm:w-fit"
              />
            </>
          )}

          {/* PAYMENT → Later, Processing, Completed */}
          {isPayment && (
            <>
              <Button
                label="Mark as Processing"
                type="button"
                variant="secondary"
                onClick={() =>
                  handleApprovePaymentTransaction("processing", "processing")
                }
                isLoading={loadingAction === "processing"}
                isDisabled={!!loadingAction}
                className="w-full sm:w-fit"
              />
              <Button
                label="Payment Completed"
                type="button"
                variant="primary"
                onClick={() =>
                  handleApprovePaymentTransaction("completed", "completed")
                }
                isLoading={loadingAction === "completed"}
                isDisabled={paymentStatus === "completed"}
                className="w-full sm:w-fit"
              />
            </>
          )}

          {/* Fallback */}
          {!isCoin && !isPayment && (
            <Button
              label="Close"
              type="button"
              variant="secondary"
              onClick={onClose}
              className="w-full sm:w-fit"
            />
          )}
        </div>
      </div>
    </Modal>
  );
};

export default ClaimedRewardDetails;
