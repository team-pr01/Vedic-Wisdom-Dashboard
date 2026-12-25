/* eslint-disable @typescript-eslint/no-explicit-any */
import Modal from "../../../Reusable/Modal/Modal";
import { User, Flag, Phone, Mail } from "lucide-react";

type TReport = {
  userId?: {
    _id?: string;
    name?: string;
    email?: string;
    countryCode?: string;
    phoneNumber?: string;
    profilePicture?: string;
  };
  report: string;
  createdAt?: string;
};

type TProductReportsProps = {
  reports: TReport[];
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const ProductReports = ({
  reports,
  isModalOpen,
  setIsModalOpen,
}: TProductReportsProps) => {
  return (
    <Modal
      isModalOpen={isModalOpen}
      setIsModalOpen={setIsModalOpen}
      heading={`Product Reports (${reports?.length || 0})`}
      width="w-[90%] sm:w-[60%] lg:w-[45%]"
    >
      {!reports || reports.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Flag className="w-6 h-6 text-neutral-300 mb-2" />
          <p className="text-sm text-neutral-500">No reports yet</p>
        </div>
      ) : (
        <div className="mt-3 max-h-[65vh] overflow-y-auto divide-y divide-neutral-100 pr-1">
          {reports.map((item, index) => {
            const user = item?.userId;
            const phone = [user?.countryCode, user?.phoneNumber]
              .filter(Boolean)
              .join(" ");

            return (
              <div key={index} className="py-3.5 first:pt-1 last:pb-1">
                {/* User + Meta */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {user?.profilePicture ? (
                      <img
                        src={user.profilePicture}
                        alt={user?.name || "User"}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 shrink-0">
                        <User size={15} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="text-sm font-medium text-neutral-900 truncate">
                        {user?.name || "Unknown User"}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2.5 text-[11px] text-neutral-400 mt-0.5">
                        {user?.email && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <Mail size={10} />
                            {user.email}
                          </span>
                        )}
                        {phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone size={10} />
                            {phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] text-neutral-300 shrink-0">
                    #{index + 1}
                  </span>
                </div>

                {/* Report text */}
                <p className="text-sm text-neutral-600 leading-relaxed mt-2 pl-10.5 break-words">
                  {item?.report}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
};

export default ProductReports;