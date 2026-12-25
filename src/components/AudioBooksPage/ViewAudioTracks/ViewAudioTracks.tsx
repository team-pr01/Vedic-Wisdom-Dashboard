import { useRef, useState } from "react";
import Loader from "../../Reusable/Loader/Loader";
import AudioTrackCard from "../AudioTrackCard/AudioTrackCard";
import Button from "../../Reusable/Button/Button";
import AddAudioTrack from "../AddAudioTrack/AddAudioTrack";
import type { TAudioTrack } from "../../../types/audioTrack.types";
import NoData from "../../Reusable/NoData/NoData";
import Drawer from "../../Reusable/Drawer/Drawer";

type TViewAudioTracksProps = {
  audioBookId: string;
  isViewAudioTracksDrawerOpen: boolean;
  setIsViewAudioTracksDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isLoading: boolean;
  data: TAudioTrack[];
};

const ViewAudioTracks: React.FC<TViewAudioTracksProps> = ({
  audioBookId,
  isViewAudioTracksDrawerOpen,
  setIsViewAudioTracksDrawerOpen,
  isLoading,
  data,
}) => {
  const [isAddAudioTrackModalOpen, setIsAddAudioTrackModalOpen] =
    useState<boolean>(false);

  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(
    null,
  );
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlay = (audioElement: HTMLAudioElement, trackId: string) => {
    // Stop currently playing audio if exists
    if (currentAudioRef.current && currentAudioRef.current !== audioElement) {
      currentAudioRef.current.pause();
    }

    // Play the new audio
    audioElement.play();

    // Update refs and state
    currentAudioRef.current = audioElement;
    setCurrentlyPlayingId(trackId);

    // Add ended event listener to reset state when audio finishes
    audioElement.onended = () => {
      setCurrentlyPlayingId(null);
      currentAudioRef.current = null;
    };
  };

  const handlePause = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      setCurrentlyPlayingId(null);
      currentAudioRef.current = null;
    }
  };

  return (
    <div>
      <Drawer
        title={`Audio Tracks (${data?.length || 0})`}
        isDrawerOpen={isViewAudioTracksDrawerOpen}
        setIsDrawerOpen={setIsViewAudioTracksDrawerOpen}
        direction="right"
      >
        <div className="flex flex-col h-full bg-neutral-50/30 relative">
          <div className="flex-1 bg-white p-4 relative flex flex-col overflow-hidden">
            {isLoading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[2px] bg-white/30 z-50">
                <Loader size="lg" text="Please wait..." />
              </div>
            ) : data?.length === 0 && !isLoading ? (
              /* Empty State */
              <NoData title="No Audio Tracks Found" />
            ) : (
              <>
                {/* Scrollable Track List */}
                <div className="flex-1 overflow-y-auto pr-1 space-y-2">
                  <div className="flex flex-col gap-4">
                    {data?.map((track) => (
                      <AudioTrackCard
                        key={track?._id}
                        track={track}
                        onPlay={handlePlay}
                        onPause={handlePause}
                        isGloballyPlaying={currentlyPlayingId === track._id}
                        currentlyPlayingId={currentlyPlayingId}
                      />
                    ))}
                  </div>
                </div>

                {/* Sticky Bottom-Right Footer */}
                <div className="sticky bottom-0 right-0 bg-white pt-3 pb-1 flex justify-end">
                  <Button
                    label="Add Audio Track"
                    onClick={() => {
                      setIsAddAudioTrackModalOpen(true);
                    }}
                    variant="primary"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </Drawer>

        <AddAudioTrack
          audioBookId={audioBookId}
          isAddAudioTrackModalOpen={isAddAudioTrackModalOpen}
          setIsAddAudioTrackModalOpen={setIsAddAudioTrackModalOpen}
        />
    </div>
  );
};

export default ViewAudioTracks;