import { bootstrapPublishedRooms } from "@/lib/public-rooms-bootstrap";
import { RoomDiscovery } from "./room-discovery";
import { RoomsIntro } from "./rooms-intro";
import styles from "./rooms.module.css";

export function RoomsPageBootstrapFallback() {
  const rooms = bootstrapPublishedRooms();
  return (
    <div className={styles.roomsPage} data-rooms-page="" aria-busy="true" aria-label="Loading accommodation">
      <RoomsIntro pageResolution={{ kind: "fallback" }} />
      <RoomDiscovery rooms={rooms} origin="official-website" />
    </div>
  );
}