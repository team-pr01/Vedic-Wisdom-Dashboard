/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import { useUpdateVendorStatusMutation } from "../../../../redux/Features/Shop/vendorApi";
import Modal from "../../../Reusable/Modal/Modal";
import Textarea from "../../../Reusable/TextArea/TextArea";
import Button from "../../../Reusable/Button/Button";
import toast from "react-hot-toast";

type TFormData = {
  rejectionReason: string;
};

type TRejectVendorModalProps = {
  isRejectVendorModalOpen: boolean;
  setIsRejectVendorModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  vendorId: string;
};

const RejectVendorModal: React.FC<TRejectVendorModalProps> = ({
  isRejectVendorModalOpen,
  setIsRejectVendorModalOpen,
  vendorId,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TFormData>();

  const [updateVendorStatus, { isLoading: isUpdatingStatus }] =
    useUpdateVendorStatusMutation();

  const handleRejectVendor = async (data: TFormData) => {
    const payload = {
      status: "rejected",
      rejectionReason: data.rejectionReason,
    };

    try {
      await updateVendorStatus({ id: vendorId, data: payload }).unwrap();
      toast.success("Vendor rejected successfully");
      reset();
      setIsRejectVendorModalOpen(false);
    } catch (error: any) {
      console.log(error);
      toast.error(error?.data?.message || "Something went wrong");
    }
  };

  return (
    <Modal
      isModalOpen={isRejectVendorModalOpen}
      setIsModalOpen={setIsRejectVendorModalOpen}
      heading="Reject Vendor"
    >
      <div>
        <form
          onSubmit={handleSubmit(handleRejectVendor)}
          className="flex flex-col gap-6 font-Nunito mt-5"
        >
          {/* Rejection Reason */}
          <Textarea
            label="Rejection Reason"
            placeholder="Describe the reason for rejection"
            error={errors.rejectionReason}
            {...register("rejectionReason", {
              required: "Rejection reason is required",
            })}
          />

          <div className="flex gap-3 justify-end">
            <Button
              label={"Cancel"}
              type="button"
              variant="secondary"
              className="py-1.75 w-full md:w-fit"
              onClick={() => {
                reset();
                setIsRejectVendorModalOpen(false);
              }}
            />
            <Button
              type="submit"
              label={"Reject"}
              variant="danger"
              className="py-1.75 w-full md:w-fit"
              isLoading={isUpdatingStatus}
              isDisabled={isUpdatingStatus}
            />
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default RejectVendorModal;