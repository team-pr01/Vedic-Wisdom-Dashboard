/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import toast from "react-hot-toast";
import Button from "../../components/Reusable/Button/Button";
import Table from "../../components/Reusable/Table/Table";
import DeleteConfirmationModal from "../../components/Reusable/DeleteConfirmationModal/DeleteConfirmationModal";
import {
  useDeleteProjectMutation,
  useGetAllProjectsQuery,
} from "../../redux/Features/Project/projectApi";
import { formatDate } from "../../utils/formatDate";
import AddOrEditProject from "../../components/ProjectPage/AddOrEditProject/AddOrEditProject";

const Projects = () => {
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const skip = (page - 1) * limit;

  const [keyword, setKeyword] = useState<string>("");
  const [modalType, setModalType] = useState<string>("add");

  const [isAddOrEditProjectModalOpen, setIsAddOrEditProjectModalOpen] =
    useState<boolean>(false);

  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState<boolean>(false);

  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useGetAllProjectsQuery({
    skip,
    limit,
    keyword,
  });

  const [deleteProject] = useDeleteProjectMutation();

  const projects = data?.data?.projects || [];

  const handleDeleteProject = async () => {
    try {
      await toast.promise(deleteProject(projectId as string).unwrap(), {
        loading: "Deleting project...",
        success: "Project deleted successfully!",
        error: "Failed to delete project. Please try again.",
      });

      setShowDeleteConfirmationModal(false);
      setProjectId(null);
    } catch (err) {
      console.error("Error deleting project:", err);
    }
  };

  const projectTheads: any[] = [
    { key: "sl", label: "SL" },
    { key: "image", label: "Image" },
    { key: "title", label: "Title" },
    { key: "amount", label: "Amount" },
    { key: "progress", label: "Progress" },
    { key: "createdAt", label: "Created At" },
  ];

  const projectTableData = projects.map((project: any, index: number) => ({
    _id: project._id,

    sl: skip + index + 1,

    image: (
      <button
        type="button"
        onClick={() => setPreviewImage(project?.imageUrl as string)}
        className="size-12 rounded-lg overflow-hidden"
      >
        <img
          src={project?.imageUrl || "/placeholder.png"}
          alt={project?.title}
          className="w-full h-full object-cover"
        />
      </button>
    ),

    title: (
      <div>
        <p className="font-semibold">{project?.title}</p>
        <p className="text-xs text-neutral-500 mt-1">
          <strong>Location:</strong> {project?.location}
        </p>
        <p className="text-xs text-neutral-500 mt-1">
          <strong>Start date:</strong> {formatDate(project?.startDate)}
        </p>
      </div>
    ),

    amount: (
      <div className="text-sm font-medium text-neutral-700">
        {project?.currency} {project?.amountNeeded}
      </div>
    ),

    progress: (
      <div className="flex flex-col gap-1 w-35">
        <div className="flex justify-between text-xs text-neutral-500">
          <span>
            {project?.currency} {project?.amountRaised || 0}
          </span>
          <span>
            {project?.amountNeeded
              ? Math.min(
                  100,
                  Math.round(
                    ((project?.amountRaised || 0) / project?.amountNeeded) *
                      100,
                  ),
                )
              : 0}
            %
          </span>
        </div>

        <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-10"
            style={{
              width: `${
                project?.amountNeeded
                  ? Math.min(
                      100,
                      ((project?.amountRaised || 0) / project?.amountNeeded) *
                        100,
                    )
                  : 0
              }%`,
            }}
          />
        </div>
      </div>
    ),

    createdAt: (
      <span className="text-sm text-neutral-500">
        {formatDate(project?.createdAt)}
      </span>
    ),
  }));

  const children = (
    <div className="flex items-center gap-3">
      <Button
        label="Add New"
        onClick={() => {
          setModalType("add");
          setProjectId(null);
          setIsAddOrEditProjectModalOpen(true);
        }}
        className="px-3 py-2"
      />
    </div>
  );

  const handleSearch = (k: string) => {
    setKeyword(k);
    setPage(1);
  };

  return (
    <div>
      <Table<any>
        title={`All Projects (${data?.data?.meta?.total || projects.length})`}
        description="Manage all projects"
        theads={projectTheads}
        data={projectTableData}
        totalPages={data?.data?.meta?.totalPages || 1}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        isLoading={isLoading || isFetching}
        onSearch={handleSearch}
        limit={limit}
        setLimit={setLimit}
        children={children}
        onEditItem={(row: any) => {
          setModalType("edit");
          setProjectId(row?._id);
          setIsAddOrEditProjectModalOpen(true);
        }}
        onDeleteItem={(row: any) => {
          setProjectId(row?._id);
          setShowDeleteConfirmationModal(true);
        }}
      />

      {isAddOrEditProjectModalOpen && (
        <AddOrEditProject
          isAddOrEditProjectModalOpen={isAddOrEditProjectModalOpen}
          setIsAddOrEditProjectModalOpen={setIsAddOrEditProjectModalOpen}
          modalType={modalType}
          setModalType={setModalType}
          projectId={projectId as string}
        />
      )}

      {showDeleteConfirmationModal && (
        <DeleteConfirmationModal
          onClose={() => {
            setShowDeleteConfirmationModal(false);
            setProjectId(null);
          }}
          onConfirm={handleDeleteProject}
        />
      )}

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Project preview"
            className="max-h-[90%] max-w-[90%] rounded-lg"
          />
        </div>
      )}
    </div>
  );
};

export default Projects;
